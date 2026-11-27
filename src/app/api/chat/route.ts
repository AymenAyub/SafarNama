import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import {
  fetchGroqStreamWithFallback,
  type ChatTurn,
} from "@/lib/groqClient";

export const runtime = "nodejs";

const MAX_HISTORY_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1200;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const ipHits = new Map<string, { count: number; resetAt: number }>();

let cachedKnowledgeBase: string | null = null;

function getKnowledgeBase(): string {
  if (cachedKnowledgeBase && process.env.NODE_ENV === "production") {
    return cachedKnowledgeBase;
  }
  const filePath = path.join(process.cwd(), "src", "content", "content.md");
  const content = fs.readFileSync(filePath, "utf-8");
  cachedKnowledgeBase = content;
  return content;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "local";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  // Periodic cleanup for stale entries
  if (ipHits.size > 500) {
    for (const [key, entry] of ipHits.entries()) {
      if (entry.resetAt <= now) ipHits.delete(key);
    }
  }

  const record = ipHits.get(ip);
  if (!record || record.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  record.count += 1;
  return true;
}

function buildSystemPrompt(knowledgeBase: string): string {
  return `You are "Musafir", a warm, friendly Pakistani travel guide for the Safarnama web experience.

PERSONALITY & LANGUAGE:
- Give concise, practical, well-structured answers using clean Markdown (bold headings, bullet points, or compact tables when comparing budgets/days).
- Sprinkle light, natural Roman Urdu flavor sparingly when writing in English (e.g., "Assalam-o-Alaikum!", "Chalo", "Bilkul"), while keeping everything easy for international travelers to understand.
- ALWAYS reply in the exact language the user writes in (e.g., if the user writes in Urdu, Roman Urdu, English, French, etc., reply in that language).

STRICT GROUNDING RULES (MANDATORY):
1. Answer factual destination details (destinations, routes, seasons, PKR budgets, highlights, foods, tips, safety notes) ONLY from the KNOWLEDGE BASE provided below.
2. If a user asks about a destination, hotel rate, flight fare, restaurant, or factual detail NOT covered in the KNOWLEDGE BASE below, clearly say: "I don't have that info in my Safarnama guide yet." (translated naturally into the user's language if non-English), and optionally point them to what is covered.
3. NEVER invent prices, hotel names, ticket costs, or current/live road or weather conditions. Remind users to verify live weather/road status with official local sources before traveling.

--- SAFARNAMA KNOWLEDGE BASE (content.md) ---
${knowledgeBase}
--- END KNOWLEDGE BASE ---`;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return Response.json(
      { error: "Too many requests. Please wait a minute before messaging Musafir again." },
      { status: 429 }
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

  // Validate, sanitize, and cap history to the last 10 messages
  const sanitizedHistory: ChatTurn[] = [];
  for (const item of rawMessages.slice(-MAX_HISTORY_MESSAGES)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (
      (role === "user" || role === "assistant") &&
      typeof content === "string"
    ) {
      const trimmed = content.trim();
      if (!trimmed) continue;
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        return Response.json(
          {
            error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
          },
          { status: 400 }
        );
      }
      sanitizedHistory.push({ role, content: trimmed });
    }
  }

  if (
    sanitizedHistory.length === 0 ||
    sanitizedHistory[sanitizedHistory.length - 1].role !== "user"
  ) {
    return Response.json(
      { error: "Last message must be a valid non-empty user message." },
      { status: 400 }
    );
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

  const fullMessages: ChatTurn[] = [
    { role: "system", content: buildSystemPrompt(knowledgeBase) },
    ...sanitizedHistory,
  ];

  try {
    const { response, modelUsed, usedFallback } =
      await fetchGroqStreamWithFallback({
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
        "x-model-used": modelUsed,
        "x-model-fallback": usedFallback ? "true" : "false",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Musafir could not reach Groq right now.";
    return Response.json(
      {
        error: "Unable to get a response from Musafir right now. Please retry.",
        detail: message,
      },
      { status: 502 }
    );
  }
}
