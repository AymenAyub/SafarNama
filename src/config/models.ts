export interface GroqModelOption {
  id: string;
  label: string;
  role: "primary" | "fallback";
}

/**
 * Ordered Groq model fallback chain.
 * Model IDs change often: re-check the list with
 * GET https://api.groq.com/openai/v1/models before deploying.
 */
export const GROQ_MODELS: GroqModelOption[] = [
  {
    id: "openai/gpt-oss-120b",
    label: "GPT OSS 120B",
    role: "primary",
  },
  {
    id: "openai/gpt-oss-20b",
    label: "GPT OSS 20B",
    role: "fallback",
  },
  {
    id: "qwen/qwen3.8-27b",
    label: "Qwen3.8 27B",
    role: "fallback",
  },
];