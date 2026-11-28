"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Check,
  Compass,
  Copy,
  MessageCircle,
  RotateCcw,
  Send,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { consumeGroqSSE, sendMusafirChat } from "@/lib/groqClient";
import { useChatHistory, type ChatMessage } from "@/hooks/useChatHistory";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { CHAT_LIMITS } from "@/config/chatLimits";

const QUICK_REPLIES = [
  "Best time for Hunza?",
  "3-day Lahore plan",
  "Budget trip under 50k",
  "Family-friendly places",
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export interface ChatbotHandle {
  sendPrompt: (prompt: string) => void;
}

interface ChatbotWidgetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ChatbotWidget = forwardRef<ChatbotHandle, ChatbotWidgetProps>(
  function ChatbotWidget({ isOpen, onOpenChange }, ref) {
    const reducedMotion = useReducedMotionSafe();
    const { messages, setMessages, clearHistory } = useChatHistory();
    const [input, setInput] = useState("");
    const [isStreaming, setIsStreaming] = useState(false);
    const [errorState, setErrorState] = useState<{
      message: string;
      lastPrompt: string;
    } | null>(null);
    const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const abortRef = useRef<AbortController | null>(null);
    const bottomAnchorRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesRef = useRef<ChatMessage[]>(messages);

    useEffect(() => {
      messagesRef.current = messages;
    }, [messages]);

    // Smooth scroll only when idle; while streaming use instant scroll to avoid jitter
    useEffect(() => {
      if (isOpen) {
        bottomAnchorRef.current?.scrollIntoView({
          behavior: reducedMotion || isStreaming ? "auto" : "smooth",
        });
      }
    }, [messages, isOpen, isStreaming, reducedMotion]);

    useEffect(() => {
      if (isOpen) {
        const t = setTimeout(() => inputRef.current?.focus(), 120);
        return () => clearTimeout(t);
      }
    }, [isOpen]);

    const sendMessage = useCallback(
      async (rawText: string, reuseLastUser = false) => {
        const text = rawText.trim();
        if (!text || isStreaming) return;

        setErrorState(null);
        setFallbackNotice(null);

        let workingHistory = messagesRef.current;

        if (!reuseLastUser) {
          const userMsg: ChatMessage = {
            id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: "user",
            content: text,
            timestamp: new Date().toISOString(),
          };
          workingHistory = [...workingHistory, userMsg];
          setMessages(workingHistory);
          setInput("");
        }

        const assistantId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const assistantPlaceholder: ChatMessage = {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantPlaceholder]);
        setIsStreaming(true);

        const controller = new AbortController();
        abortRef.current = controller;

        // Token batching: at most one UI update per animation frame
        let accumulated = "";
        let rafId: number | null = null;
        const cancelPendingFrame = () => {
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        };
        const flushNow = () => {
          cancelPendingFrame();
          const snapshot = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: snapshot } : m
            )
          );
        };

        try {
          const { response, modelUsed, usedFallback } = await sendMusafirChat({
            history: workingHistory.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            signal: controller.signal,
          });

          if (usedFallback) {
            setFallbackNotice(modelUsed);
          }

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, modelUsed, usedFallback } : m
            )
          );

          if (!response.body) {
            throw new Error("Empty response stream from server.");
          }

          await consumeGroqSSE(response.body, (token) => {
            accumulated += token;
            if (rafId === null) {
              rafId = requestAnimationFrame(() => {
                rafId = null;
                flushNow();
              });
            }
          });
          flushNow(); // make sure the last tokens are shown

          if (!accumulated.trim()) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                    ...m,
                    content:
                      "I didn't receive any text back. Please try asking again.",
                  }
                  : m
              )
            );
          }
        } catch (err) {
          if (controller.signal.aborted) {
            // Keep whatever text had already arrived
            flushNow();
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId && !m.content.trim()
                  ? { ...m, content: "*Stopped.*" }
                  : m
              )
            );
          } else {
            cancelPendingFrame();
            const msg =
              err instanceof Error
                ? err.message
                : "Something went wrong reaching Musafir.";
            setMessages((prev) => prev.filter((m) => m.id !== assistantId));
            setErrorState({ message: msg, lastPrompt: text });
          }
        } finally {
          cancelPendingFrame();
          abortRef.current = null;
          setIsStreaming(false);
        }
      },
      [isStreaming, setMessages]
    );

    useImperativeHandle(
      ref,
      () => ({
        sendPrompt: (prompt: string) => {
          onOpenChange(true);
          void sendMessage(prompt);
        },
      }),
      [onOpenChange, sendMessage]
    );

    const handleStop = () => {
      abortRef.current?.abort();
    };

    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      void sendMessage(input);
    };

    const handleCopy = async (id: string, content: string) => {
      try {
        await navigator.clipboard.writeText(content);
        setCopiedId(id);
        setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
      } catch {
        // Clipboard unavailable
      }
    };

    return (
      <>
        {!isOpen && (
          <div className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
            {!reducedMotion && (
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full opacity-35"
                style={{ backgroundColor: "var(--accent-primary)" }}
              />
            )}
            <button
              type="button"
              onClick={() => onOpenChange(true)}
              aria-label="Open Musafir AI travel guide chat"
              className="relative flex items-center gap-2.5 rounded-full px-4 py-3.5 text-sm font-semibold shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-primary-text)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Ask Musafir</span>
            </button>
          </div>
        )}

        <AnimatePresence>
          {isOpen && (
            <motion.aside
              role="dialog"
              aria-label="Musafir Pakistan AI Travel Guide"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 24, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20, scale: 0.96 }
              }
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 flex flex-col overflow-hidden border sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[430px] sm:rounded-3xl"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between gap-2 border-b px-4 py-3.5"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-primary-text)",
                    }}
                  >
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      className="truncate text-base font-bold"
                      style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                      Musafir
                    </h2>
                    <p
                      className="truncate text-[11px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Pakistani Travel Guide · Grounded in Safarnama
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isStreaming) handleStop();
                        clearHistory();
                        setErrorState(null);
                        setFallbackNotice(null);
                      }}
                      aria-label="Clear chat history"
                      className="inline-flex h-9 items-center gap-1 rounded-full border px-2.5 text-xs font-medium cursor-pointer"
                      style={{
                        borderColor: "var(--border-strong)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden xs:inline">Clear</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close Musafir chat"
                    className="flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                    style={{
                      borderColor: "var(--border-strong)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {fallbackNotice && (
                <div
                  role="status"
                  className="flex items-center justify-between border-b px-4 py-1.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: "var(--accent-secondary-soft)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--accent-secondary)",
                  }}
                >
                  <span>Switched to backup model ({fallbackNotice})</span>
                </div>
              )}

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.length === 0 ? (
                  <div
                    className="rounded-2xl border p-4 text-sm leading-relaxed"
                    style={{
                      backgroundColor: "var(--bg-secondary)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                      Assalam-o-Alaikum! I&apos;m Musafir.
                    </p>
                    <p className="mt-1.5">
                      Ask me about routes, best seasons, PKR budgets, local food, or
                      safety tips for any of Safarnama&apos;s 10 Pakistani
                      destinations. Write in English, Urdu, or Roman Urdu!
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === "user";
                    const isEmptyStreamingBot =
                      !isUser && isStreaming && msg.content.length === 0;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? "items-end" : "items-start"
                          }`}
                      >
                        <div
                          className={`relative max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-sm ${isUser ? "rounded-br-sm" : "rounded-bl-sm"
                            }`}
                          style={{
                            backgroundColor: isUser
                              ? "var(--chat-user-bg)"
                              : "var(--chat-bot-bg)",
                            color: isUser
                              ? "var(--chat-user-text)"
                              : "var(--chat-bot-text)",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap leading-relaxed">
                              {msg.content}
                            </p>
                          ) : isEmptyStreamingBot ? (
                            <div
                              aria-label="Musafir is typing"
                              className="flex items-center gap-1.5 py-1"
                            >
                              <span className="h-2 w-2 animate-bounce rounded-full bg-current opacity-60 [animation-delay:-0.3s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-current opacity-60 [animation-delay:-0.15s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-current opacity-60" />
                            </div>
                          ) : (
                            <div className="musafir-markdown">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ ...props }) => (
                                    <a
                                      {...props}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    />
                                  ),
                                }}
                              >
                                {msg.content}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>

                        <div
                          className="mt-1 flex items-center gap-2 px-1 text-[10px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <span>{formatTime(msg.timestamp)}</span>
                          {!isUser && msg.content && !isEmptyStreamingBot && (
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.content)}
                              aria-label="Copy response"
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:underline cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                  Copy
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {errorState && (
                  <div
                    role="alert"
                    className="rounded-2xl border p-3.5 text-xs"
                    style={{
                      backgroundColor: "var(--accent-secondary-soft)",
                      borderColor: "var(--accent-secondary)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: "var(--accent-secondary)" }}
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <p className="font-semibold">Couldn&apos;t reach Musafir</p>
                        <p className="mt-0.5 opacity-90">{errorState.message}</p>
                        <button
                          type="button"
                          onClick={() =>
                            void sendMessage(errorState.lastPrompt, true)
                          }
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--accent-primary-text)",
                          }}
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Retry
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={bottomAnchorRef} />
              </div>

              {/* Quick reply chips */}
              <div
                className="flex gap-1.5 overflow-x-auto border-t px-3 py-2"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                {QUICK_REPLIES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void sendMessage(chip)}
                    className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-opacity disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Character counter, visible only near the limit */}
              {input.length > CHAT_LIMITS.MAX_USER_MESSAGE_CHARS * 0.8 && (
                <div
                  className="px-4 pb-1 text-right text-[11px]"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    color:
                      input.length >= CHAT_LIMITS.MAX_USER_MESSAGE_CHARS
                        ? "var(--accent-secondary)"
                        : "var(--text-muted)",
                  }}
                >
                  {input.length} / {CHAT_LIMITS.MAX_USER_MESSAGE_CHARS}
                </div>
              )}

              {/* Input form */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <label htmlFor="musafir-input" className="visually-hidden">
                  Ask Musafir a question about traveling in Pakistan
                </label>
                <input
                  ref={inputRef}
                  id="musafir-input"
                  type="text"
                  maxLength={CHAT_LIMITS.MAX_USER_MESSAGE_CHARS}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Hunza, PKR budgets, Lahore..."
                  className="flex-1 rounded-full border px-4 py-2.5 text-sm"
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop generating response"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-secondary)",
                      color: "var(--on-accent-secondary)",
                    }}
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-opacity disabled:opacity-45 cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-primary-text)",
                    }}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </form>
            </motion.aside>
          )}
        </AnimatePresence>
      </>
    );
  }
);