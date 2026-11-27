import { GROQ_MODELS } from "@/config/models";

export interface ChatTurn {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqStreamResult {
  response: Response;
  modelUsed: string;
  usedFallback: boolean;
}

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

function shouldFallback(status: number, bodyText: string): boolean {
  if (status === 429 || status >= 500) return true;
  if (status === 404 || status === 400) {
    const lower = bodyText.toLowerCase();
    return (
      lower.includes("model") &&
      (lower.includes("not found") ||
        lower.includes("does not exist") ||
        lower.includes("decommissioned") ||
        lower.includes("deprecated") ||
        lower.includes("unavailable"))
    );
  }
  return false;
}

/**
 * Calls Groq Chat Completions with streaming enabled and iterates through
 * `GROQ_MODELS` automatically if a model hits 429, 5xx, network error,
 * or model-not-found / decommissioned errors.
 *
 * Used by default in `src/app/api/chat/route.ts` (server-side, keeping GROQ_API_KEY private).
 * Can also be invoked directly from the browser when NEXT_PUBLIC_GROQ_CLIENT_MODE="true".
 */
export async function fetchGroqStreamWithFallback(params: {
  apiKey: string;
  messages: ChatTurn[];
  signal?: AbortSignal;
  temperature?: number;
  maxTokens?: number;
}): Promise<GroqStreamResult> {
  const { apiKey, messages, signal, temperature = 0.35, maxTokens = 900 } = params;

  let lastErrorMessage = "All Groq models are currently unavailable.";

  for (let i = 0; i < GROQ_MODELS.length; i++) {
    const candidate = GROQ_MODELS[i];
    const usedFallback = i > 0;

    try {
      const upstream = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: candidate.id,
          messages,
          stream: true,
          temperature,
          max_tokens: maxTokens,
        }),
        signal,
      });

      if (upstream.ok && upstream.body) {
        return {
          response: upstream,
          modelUsed: candidate.id,
          usedFallback,
        };
      }

      const errText = await upstream.text().catch(() => "");
      lastErrorMessage = `Model ${candidate.id} failed (${upstream.status}): ${errText.slice(0, 200)}`;

      if (shouldFallback(upstream.status, errText) && i < GROQ_MODELS.length - 1) {
        continue;
      }

      throw new Error(lastErrorMessage);
    } catch (err) {
      if (signal?.aborted) {
        throw err;
      }
      lastErrorMessage =
        err instanceof Error ? err.message : "Network error reaching Groq.";
      if (i < GROQ_MODELS.length - 1) {
        continue;
      }
    }
  }

  throw new Error(lastErrorMessage);
}

/**
 * Client-side entrypoint for Musafir chat.
 * Defaults to calling our Next.js Route Handler (`/api/chat`) so GROQ_API_KEY stays secret.
 * If NEXT_PUBLIC_GROQ_CLIENT_MODE === "true" and NEXT_PUBLIC_GROQ_API_KEY is set,
 * calls Groq directly from the browser (exposes key to browser; documented in README).
 */
export async function sendMusafirChat(params: {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  signal: AbortSignal;
  fallbackKnowledge?: string;
}): Promise<GroqStreamResult> {
  const { history, signal, fallbackKnowledge } = params;
  const trimmedHistory = history.slice(-10);

  const clientMode = process.env.NEXT_PUBLIC_GROQ_CLIENT_MODE === "true";
  const publicKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;

  if (clientMode && publicKey) {
    const systemTurn: ChatTurn = {
      role: "system",
      content: `You are "Musafir", a friendly Pakistani travel guide. Reply in the user's language with light Roman Urdu flavor when in English. Only answer factual destination details from this guide and say "I don't have that info" if missing.\n\n${fallbackKnowledge ?? ""}`,
    };
    return fetchGroqStreamWithFallback({
      apiKey: publicKey,
      messages: [systemTurn, ...trimmedHistory],
      signal,
    });
  }

  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: trimmedHistory }),
    signal,
  });

  if (!res.ok) {
    let errorMessage = `Request failed (${res.status})`;
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) errorMessage = json.error;
    } catch {
      // ignore
    }
    throw new Error(errorMessage);
  }

  return {
    response: res,
    modelUsed: res.headers.get("x-model-used") ?? GROQ_MODELS[0].id,
    usedFallback: res.headers.get("x-model-fallback") === "true",
  };
}

/**
 * Parses an OpenAI-compatible SSE stream from Groq or `/api/chat` and invokes
 * `onToken` as each text delta arrives.
 */
export async function consumeGroqSSE(
  body: ReadableStream<Uint8Array>,
  onToken: (token: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (payload === "[DONE]") return;

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          onToken(delta);
        }
      } catch {
        // Ignore malformed partial SSE frames
      }
    }
  }
}
