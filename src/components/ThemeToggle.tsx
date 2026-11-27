"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const emptySubscribe = () => () => {};

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";
  const nextMode = isDark ? "Din (Day)" : "Raat (Night)";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`Switch theme to ${nextMode}`}
      className="relative inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors min-h-[38px] min-w-[38px] cursor-pointer"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
        color: "var(--text-primary)",
      }}
    >
      <span className="relative flex h-4 w-4 items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {!mounted ? (
            <Sun key="placeholder" className="h-4 w-4 opacity-70" aria-hidden="true" />
          ) : isDark ? (
            <motion.span
              key="moon"
              initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-center"
            >
              <Moon className="h-4 w-4" style={{ color: "var(--accent-primary)" }} aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ rotate: 60, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -60, scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-center"
            >
              <Sun className="h-4 w-4" style={{ color: "var(--accent-secondary)" }} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {showLabel && (
        <span className="whitespace-nowrap">
          {mounted ? (isDark ? "Raat" : "Din") : "Theme"}
        </span>
      )}
    </button>
  );
}
