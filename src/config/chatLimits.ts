export const CHAT_LIMITS = {
  MAX_USER_MESSAGE_CHARS: 4000,
  MAX_HISTORY_MESSAGES: 12,
  MAX_HISTORY_MESSAGE_CHARS: 1500, // old messages get truncated, never rejected
  HISTORY_CHAR_BUDGET: 12000, // ~3000 tokens of history
  MAX_KNOWLEDGE_CHARS: 12000, // ~3000 tokens of knowledge context
  RATE_LIMIT_WINDOW_MS: 60_000,
  RATE_LIMIT_MAX_REQUESTS: 20,
} as const;