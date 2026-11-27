"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass } from "lucide-react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function LoadingScreen() {
  const reducedMotion = useReducedMotionSafe();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(() => setVisible(false), 220);
      return () => clearTimeout(t);
    }

    const start = performance.now();
    const duration = 900;
    let rafId = 0;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        hideTimer = setTimeout(() => setVisible(false), 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [reducedMotion]);

  const shownProgress = reducedMotion ? 100 : progress;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: "easeInOut" }}
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
          style={{
            backgroundColor: "var(--bg-primary)",
            color: "var(--text-primary)",
          }}
        >
          <motion.div
            initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center text-center max-w-xs w-full"
          >
            <div
              className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <Compass
                className="h-8 w-8"
                style={{ color: "var(--accent-primary)" }}
              />
            </div>

            <p
              className="text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Safarnama
            </p>
            <p
              className="mt-1 text-xs uppercase tracking-[0.26em]"
              style={{ color: "var(--text-muted)" }}
            >
              Pakistan Travel Chronicle
            </p>

            <div
              className="mt-6 h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--bg-secondary)" }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-75"
                style={{
                  width: `${shownProgress}%`,
                  background:
                    "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
                }}
              />
            </div>
            <span
              className="mt-2 text-xs font-medium tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {shownProgress}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
