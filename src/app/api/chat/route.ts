import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import {
  fetchGroqStreamWithFallback,
  GroqError,
  type ChatTurn,
} from "@/lib/groqClient";
import { selectContext } from "@/lib/contextSelector";
import { CHAT_LIMITS } from "@/config/chatLimits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ipHits = new Map<string, { count: number; resetAt: number }>();

let cachedKnowledgeBase: string | null = null;

function getKnowledgeBase(): string {
  if (cachedKnowledgeBase && process.env.NODE_ENV === "production") {
    return cachedKnowledgeBase;
  }
  const filePath = path.join(process.cwd(), "src", "content", "content.md");
  cachedKnowledgeBase = fs.readFileSync(filePath, "utf-8");
  return cachedKnowledgeBase;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") ?? "local";
}

function checkRateLimit(ip: string): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [key, entry] of ipHits.entries()) {
      if (entry.resetAt <= now) ipHits.delete(key);
    }
  }

  const record = ipHits.get(ip);
  if (!record || record.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + CHAT_LIMITS.RATE_LIMIT_WINDOW_MS });
    return { ok: true, retryAfterSec: 0 };
  }
  if (record.count >= CHAT_LIMITS.RATE_LIMIT_MAX_REQUESTS) {
    return { ok: false, retryAfterSec: Math.ceil((record.resetAt - now) / 1000) };
  }
  record.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

function buildSystemPrompt(knowledgeContext: string): string {
  return `You are "Musafir", a warm, friendly Pakistani travel guide for the Safarnama web experience.

PERSONALITY & LANGUAGE:
- Give concise, practical, well-structured answers using clean Markdown (bold headings, bullet points, or compact tables when comparing budgets/days).
- Sprinkle light, natural Roman Urdu flavor sparingly when writing in English (e.g., "Assalam-o-Alaikum!", "Chalo", "Bilkul"), while keeping everything easy for international travelers to understand.
- ALWAYS reply in the exact language the user writes in (e.g., if the user writes in Urdu, Roman Urdu, English, French, etc., reply in that language).

STRICT GROUNDING RULES (MANDATORY):
1. Answer factual destination details (destinations, routes, seasons, PKR budgets, highlights, foods, tips, safety notes) ONLY from the KNOWLEDGE BASE provided below.
2. If a user asks about a destination, hotel rate, flight fare, restaurant, or factual detail NOT covered in the KNOWLEDGE BASE below, clearly say: "I don't have that info in my Safarnama guide yet." (translated naturally into the user's language if non-English), and optionally point them to what is covered.
3. NEVER invent prices, hotel names, ticket costs, or current/live road or weather conditions. Remind users to verify live weather/road status with official local sources before traveling.

--- SAFARNAMA KNOWLEDGE BASE (content.md, excerpt relevant to this question) ---
${knowledgeContext}
--- END KNOWLEDGE BASE ---`;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.ok) {
    return Response.json(
      {
        error: `Too many requests. Please wait about ${limit.retryAfterSec} seconds before messaging Musafir again.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "gsk_your_groq_api_key_here") {
    return Response.json(
      {
        error:
          "GROQ_API_KEY is not configured on the server. Add it to .env.local to enable Musafir.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawMessages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return Response.json(
      { error: "Request must include a non-empty messages array." },
      { status: 400 }
    );
  }

  // Validate shape only. Long OLD messages are truncated later, never rejected.
  const parsed: ChatTurn[] = [];
  for (const item of rawMessages.slice(-40)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role === "user" || role === "assistant") && typeof content === "string") {
      const trimmed = content.trim();
      if (trimmed) parsed.push({ role, content: trimmed });
    }
  }

  const lastMessage = parsed[parsed.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    return Response.json(
      { error: "Last message must be a valid non-empty user message." },
      { status: 400 }
    );
  }

  // The length limit applies ONLY to the new user message
  if (lastMessage.content.length > CHAT_LIMITS.MAX_USER_MESSAGE_CHARS) {
    const over = lastMessage.content.length - CHAT_LIMITS.MAX_USER_MESSAGE_CHARS;
    return Response.json(
      {
        error: `Your message is too long. Please shorten it by about ${over} characters (limit: ${CHAT_LIMITS.MAX_USER_MESSAGE_CHARS}).`,
      },
      { status: 400 }
    );
  }

  // Trim history to a character budget, newest first, oldest dropped
  const history = parsed.slice(0, -1);
  let budget = CHAT_LIMITS.HISTORY_CHAR_BUDGET - lastMessage.content.length;
  const kept: ChatTurn[] = [];
  for (
    let i = history.length - 1;
    i >= 0 && kept.length < CHAT_LIMITS.MAX_HISTORY_MESSAGES;
    i--
  ) {
    let content = history[i].content;
    if (content.length > CHAT_LIMITS.MAX_HISTORY_MESSAGE_CHARS) {
      content = content.slice(0, CHAT_LIMITS.MAX_HISTORY_MESSAGE_CHARS) + "…";
    }
    if (content.length > budget) break;
    budget -= content.length;
    kept.unshift({ role: history[i].role, content });
  }

  let knowledgeBase: string;
  try {
    knowledgeBase = getKnowledgeBase();
  } catch {
    return Response.json(
      { error: "Could not load Safarnama knowledge base (content.md)." },
      { status: 500 }
    );
  }

  const queryText = [...kept, lastMessage]
    .filter((m) => m.role === "user")
    .slice(-2)
    .map((m) => m.content)
    .join(" ");
  const knowledgeContext = selectContext(
    knowledgeBase,
    queryText,
    CHAT_LIMITS.MAX_KNOWLEDGE_CHARS
  );

  const fullMessages: ChatTurn[] = [
    { role: "system", content: buildSystemPrompt(knowledgeContext) },
    ...kept,
    lastMessage,
  ];

  console.info(
    `[musafir] request: userChars=${lastMessage.content.length}, historyMsgs=${kept.length}, contextChars=${knowledgeContext.length}`
  );

  try {
    const { response, modelUsed, usedFallback } = await fetchGroqStreamWithFallback({
      apiKey,
      messages: fullMessages,
      signal: req.signal,
    });

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
        "x-model-used": modelUsed,
        "x-model-fallback": usedFallback ? "true" : "false",
      },
    });
  } catch (err) {
    const status = err instanceof GroqError ? err.status : undefined;
    const detail = err instanceof Error ? err.message : "Unknown error";
    console.error("[musafir] all models failed:", detail);

    if (status === 401 || status === 403) {
      return Response.json(
        { error: "Musafir's API key was rejected. Please check GROQ_API_KEY on the server." },
        { status: 502 }
      );
    }
    if (status === 429) {
      return Response.json(
        { error: "Musafir is getting a lot of requests right now. Please wait a few seconds and tap Retry." },
        { status: 429 }
      );
    }
    return Response.json(
      { error: "Musafir is busy right now. Please tap Retry in a moment." },
      { status: 502 }
    );
  }
}