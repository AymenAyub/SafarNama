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
const HEADERS_TIMEOUT_MS = 15_000; // wait for Groq to accept the request
const FIRST_TOKEN_TIMEOUT_MS = 20_000; // wait for the first real text token
const MAX_RETRY_AFTER_MS = 3_000; // short 429 waits are retried on the same model

export class GroqError extends Error {
  status?: number;
  retryAfterMs?: number;
  constructor(message: string, status?: number, retryAfterMs?: number) {
    super(message);
    this.name = "GroqError";
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

function toGroqError(err: unknown): GroqError {
  if (err instanceof GroqError) return err;
  if (err instanceof Error && err.name === "AbortError") {
    return new GroqError("Timed out waiting for the model.", 504);
  }
  return new GroqError(
    err instanceof Error ? err.message : "Network error reaching Groq."
  );
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = parseFloat(value);
  return Number.isFinite(seconds) ? Math.round(seconds * 1000) : undefined;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });
}

function hasContentDelta(sseText: string): boolean {
  for (const raw of sseText.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const parsed = JSON.parse(payload) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      const c = parsed.choices?.[0]?.delta?.content;
      if (typeof c === "string" && c.length > 0) return true;
    } catch {
      // partial frame, ignore
    }
  }
  return false;
}

/**
 * Reads the stream until the first real content token arrives (reasoning-only
 * chunks do not count). Throws if the stream ends empty or the first token
 * takes too long, so the caller can fall back to another model.
 */
async function primeStream(
  body: ReadableStream<Uint8Array>,
  ctrl: AbortController
): Promise<ReadableStream<Uint8Array>> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const buffered: Uint8Array[] = [];
  let text = "";
  let gotContent = false;
  const timer = setTimeout(() => ctrl.abort(), FIRST_TOKEN_TIMEOUT_MS);

  try {
    while (!gotContent) {
      const { done, value } = await reader.read();
      if (done) break;
      buffered.push(value);
      text += decoder.decode(value, { stream: true });
      gotContent = hasContentDelta(text);
    }
  } finally {
    clearTimeout(timer);
  }

  if (!gotContent) {
    reader.cancel().catch(() => {});
    throw new GroqError("Model returned an empty response.", 502);
  }

  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of buffered) controller.enqueue(chunk);
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}

async function attemptModel(params: {
  apiKey: string;
  modelId: string;
  messages: ChatTurn[];
  signal?: AbortSignal;
  temperature: number;
  maxTokens: number;
}): Promise<ReadableStream<Uint8Array>> {
  const { apiKey, modelId, messages, signal, temperature, maxTokens } = params;

  const ctrl = new AbortController();
  if (signal) {
    if (signal.aborted) ctrl.abort();
    else signal.addEventListener("abort", () => ctrl.abort(), { once: true });
  }

  const body: Record<string, unknown> = {
    model: modelId,
    messages,
    stream: true,
    temperature,
    max_completion_tokens: maxTokens,
  };
  // Reasoning models: keep thinking short so it does not eat the token budget
  if (modelId.startsWith("openai/gpt-oss")) {
    body.reasoning_effort = "low";
  }

  const headersTimer = setTimeout(() => ctrl.abort(), HEADERS_TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } finally {
    clearTimeout(headersTimer);
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "");
    throw new GroqError(
      `Model ${modelId} failed (${upstream.status}): ${errText.slice(0, 300)}`,
      upstream.status,
      parseRetryAfter(upstream.headers.get("retry-after"))
    );
  }

  return primeStream(upstream.body, ctrl);
}

/**
 * Tries each model in GROQ_MODELS in order. Falls back on 429, 5xx, timeouts,
 * empty responses, network errors and invalid/decommissioned models.
 * Only 401/403 (bad key) stop immediately.
 */
export async function fetchGroqStreamWithFallback(params: {
  apiKey: string;
  messages: ChatTurn[];
  signal?: AbortSignal;
  temperature?: number;
  maxTokens?: number;
}): Promise<GroqStreamResult> {
  const { apiKey, messages, signal, temperature = 0.35, maxTokens = 2048 } = params;

  let lastError = new GroqError("All Groq models are currently unavailable.");

  for (let i = 0; i < GROQ_MODELS.length; i++) {
    const modelId = GROQ_MODELS[i].id;
    let retriedSameModel = false;

    while (true) {
      const startedAt = Date.now();
      try {
        const stream = await attemptModel({
          apiKey,
          modelId,
          messages,
          signal,
          temperature,
          maxTokens,
        });
        console.info(`[musafir] ${modelId} ok, first token in ${Date.now() - startedAt}ms`);
        return {
          response: new Response(stream),
          modelUsed: modelId,
          usedFallback: i > 0,
        };
      } catch (err) {
        if (signal?.aborted) throw err; // user pressed Stop / left the page
        const e = toGroqError(err);
        lastError = e;
        console.error(
          `[musafir] ${modelId} failed after ${Date.now() - startedAt}ms (status ${e.status ?? "n/a"}): ${e.message}`
        );

        if (e.status === 401 || e.status === 403) throw e;

        if (
          e.status === 429 &&
          e.retryAfterMs !== undefined &&
          e.retryAfterMs <= MAX_RETRY_AFTER_MS &&
          !retriedSameModel
        ) {
          retriedSameModel = true;
          await sleep(e.retryAfterMs + 100, signal);
          continue;
        }
        break; // move on to the next model
      }
    }
  }

  throw lastError;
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
  const trimmedHistory = history.slice(-12);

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
 * `onToken` for each text delta. Reasoning fields are ignored, and any inline
 * <think>...</think> block is stripped.
 */
export async function consumeGroqSSE(
  body: ReadableStream<Uint8Array>,
  onToken: (token: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const OPEN = "<think>";
  const CLOSE = "</think>";
  let inThink = false;
  let pending = "";

  const partialSuffixLen = (s: string, tag: string): number => {
    for (let k = Math.min(tag.length - 1, s.length); k > 0; k--) {
      if (s.endsWith(tag.slice(0, k))) return k;
    }
    return 0;
  };

  const flush = () => {
    while (pending) {
      if (inThink) {
        const end = pending.indexOf(CLOSE);
        if (end === -1) {
          pending = pending.slice(Math.max(0, pending.length - (CLOSE.length - 1)));
          return;
        }
        pending = pending.slice(end + CLOSE.length);
        inThink = false;
      } else {
        const start = pending.indexOf(OPEN);
        if (start === -1) {
          const hold = partialSuffixLen(pending, OPEN);
          const out = pending.slice(0, pending.length - hold);
          if (out) onToken(out);
          pending = pending.slice(pending.length - hold);
          return;
        }
        if (start > 0) onToken(pending.slice(0, start));
        pending = pending.slice(start + OPEN.length);
        inThink = true;
      }
    }
  };

  const finish = () => {
    if (!inThink && pending) onToken(pending);
    pending = "";
  };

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
      if (payload === "[DONE]") {
        finish();
        return;
      }

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          pending += delta;
          flush();
        }
      } catch {
        // Ignore malformed partial SSE frames
      }
    }
  }
  finish();
}