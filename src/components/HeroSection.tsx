"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Compass, MessageSquareHeart, Sparkles } from "lucide-react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function HeroSection({ onOpenChat }: { onOpenChat: () => void }) {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionSafe();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const farY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 90]);
  const midY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 55]);
  const nearY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 24]);
  const sunY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative isolate flex min-h-[88vh] flex-col justify-center overflow-hidden border-b px-4 py-20 sm:px-6 lg:px-8"
      style={{
        background:
          "linear-gradient(180deg, var(--hero-sky-top) 0%, var(--hero-sky-bottom) 82%)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Celestial sun / moon orb with parallax */}
      <motion.div
        aria-hidden="true"
        style={{ y: sunY }}
        className="pointer-events-none absolute right-[10%] top-14 sm:right-[16%] sm:top-16"
      >
        <div
          className="h-28 w-28 rounded-full opacity-85 blur-[1px] sm:h-40 sm:w-40"
          style={{
            background:
              "radial-gradient(circle, var(--hero-celestial) 0%, transparent 72%)",
          }}
        />
      </motion.div>

      {/* Subtle floating travel motifs */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ y: [-8, 10, -8], rotate: [0, 4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[8%] top-[22%] hidden rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm md:flex items-center gap-1.5"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent-secondary)" }} />
            35°55′N · Hunza
          </motion.div>

          <motion.div
            animate={{ y: [10, -10, 10], rotate: [0, -3, 0] }}
            transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-[9%] top-[34%] hidden rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm lg:flex items-center gap-1.5"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <Compass className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
            4,500+ yrs · Indus Valley
          </motion.div>
        </div>
      )}

      {/* Parallax Mountain Layers (SVG) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] min-h-[260px] max-h-[430px] overflow-hidden"
      >
        <motion.svg
          style={{ y: farY }}
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-full w-full"
        >
          <path
            d="M0,260 L120,170 L245,220 L380,105 L515,190 L660,75 L820,185 L970,88 L1125,180 L1280,115 L1440,210 L1440,360 L0,360 Z"
            fill="var(--hero-mountain-far)"
            opacity="0.7"
          />
        </motion.svg>

        <motion.svg
          style={{ y: midY }}
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[85%] w-full"
        >
          <path
            d="M0,240 L170,145 L320,215 L470,120 L635,205 L780,115 L930,195 L1085,128 L1245,205 L1440,140 L1440,320 L0,320 Z"
            fill="var(--hero-mountain-mid)"
            opacity="0.85"
          />
        </motion.svg>

        <motion.svg
          style={{ y: nearY }}
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[66%] w-full"
        >
          <path
            d="M0,200 L140,155 L290,195 L430,130 L590,195 L760,145 L915,205 L1090,135 L1275,185 L1440,150 L1440,260 L0,260 Z"
            fill="var(--hero-mountain-near)"
          />
          <path
            d="M0,235 Q360,210 720,235 T1440,235 L1440,260 L0,260 Z"
            fill="var(--bg-primary)"
          />
        </motion.svg>
      </div>

      {/* Foreground Copy */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-4xl text-center pb-24 sm:pb-28"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]"
          style={{
            backgroundColor: "var(--bg-glass)",
            borderColor: "var(--border-strong)",
            color: "var(--accent-secondary)",
          }}
        >
          <span>Safarnama · سفرنامہ</span>
        </motion.div>

        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
          style={{
            fontFamily: "var(--font-playfair), Georgia, serif",
            lineHeight: 1.08,
            color: "var(--text-primary)",
          }}
        >
          From Karakoram Peaks to{" "}
          <span style={{ color: "var(--accent-primary)" }}>Indus Courtyards</span>
        </motion.h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
          style={{ color: "var(--text-secondary)" }}
        >
          An interactive journey across 10 unforgettable destinations in Pakistan—with
          a living map, curated PKR budgets, and{" "}
          <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
            Musafir
          </strong>
          , your grounded AI travel companion.
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <a
            href="#destinations"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-md transition-transform hover:-translate-y-0.5 active:scale-95"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-primary-text)",
            }}
          >
            Explore 10 Destinations
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold backdrop-blur-sm transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--border-strong)",
              color: "var(--text-primary)",
            }}
          >
            <MessageSquareHeart
              className="h-4 w-4"
              style={{ color: "var(--accent-secondary)" }}
              aria-hidden="true"
            />
            Chat with Musafir AI
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
