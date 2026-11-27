"use client";

import { useCallback, useSyncExternalStore } from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  modelUsed?: string;
  usedFallback?: boolean;
}

const STORAGE_KEY = "safarnama-musafir-history-v1";
const SERVER_SNAPSHOT: ChatMessage[] = [];

let cachedRaw: string | null = null;
let cachedParsed: ChatMessage[] = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function readSnapshot(): ChatMessage[] {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = SERVER_SNAPSHOT;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter(
          (m): m is ChatMessage =>
            Boolean(m) &&
            typeof m === "object" &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
      : SERVER_SNAPSHOT;
    return cachedParsed;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeStore(next: ChatMessage[]) {
  const capped = next.slice(-40);
  cachedParsed = capped;
  try {
    const serialized = JSON.stringify(capped);
    cachedRaw = serialized;
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  emitChange();
}

export function useChatHistory() {
  const messages = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => SERVER_SNAPSHOT
  );

  const setMessages = useCallback(
    (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
      const current = readSnapshot();
      const next =
        typeof updater === "function" ? updater(current) : updater;
      writeStore(next);
    },
    []
  );

  const clearHistory = useCallback(() => {
    cachedRaw = null;
    cachedParsed = SERVER_SNAPSHOT;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    emitChange();
  }, []);

  return { messages, setMessages, clearHistory };
}
