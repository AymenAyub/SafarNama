"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { TRAVEL_STATS } from "@/data/destinations";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

function AnimatedCounter({
  value,
  suffix,
  active,
  reducedMotion,
}: {
  value: number;
  suffix: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active || reducedMotion) return;

    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, value, reducedMotion]);

  const shownValue = reducedMotion ? value : display;

  return (
    <span className="tabular-nums">
      {shownValue.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.3 });
  const reducedMotion = useReducedMotionSafe();

  return (
    <section
      aria-label="Pakistan travel highlights"
      className="border-b py-12 sm:py-16"
      style={{
        backgroundColor: "var(--bg-secondary)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div ref={sectionRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRAVEL_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: reducedMotion ? 0 : idx * 0.08 }}
              className="rounded-2xl border p-6"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <p
                className="text-3xl font-extrabold sm:text-4xl"
                style={{
                  fontFamily: "var(--font-playfair), Georgia, serif",
                  color: "var(--accent-primary)",
                }}
              >
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  active={inView}
                  reducedMotion={reducedMotion}
                />
              </p>
              <h2
                className="mt-2 text-sm font-bold uppercase tracking-wider"
                style={{ color: "var(--text-primary)" }}
              >
                {stat.label}
              </h2>
              <p
                className="mt-1 text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
