"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { TRAVEL_TIPS } from "@/data/destinations";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function TipsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusText, setStatusText] = useState("");
  const reducedMotion = useReducedMotionSafe();
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSettledRef = useRef(0);

  const getSlideOffset = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    const slides = track.children;
    const target = slides[index] as HTMLElement | undefined;
    if (!target) return 0;
    return target.offsetLeft - track.offsetLeft;
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const wrapped = (index + TRAVEL_TIPS.length) % TRAVEL_TIPS.length;
      setActiveIndex(wrapped);
      track.scrollTo({
        left: getSlideOffset(wrapped),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [getSlideOffset, reducedMotion]
  );

  const handleSettled = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    let closest = 0;
    let minDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(
        child.offsetLeft - track.offsetLeft - track.scrollLeft
      );
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveIndex(closest);
    if (closest !== lastSettledRef.current) {
      lastSettledRef.current = closest;
      setStatusText(`Tip ${closest + 1} of ${TRAVEL_TIPS.length}: ${TRAVEL_TIPS[closest].title}`);
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      if (!supportsScrollEnd) {
        if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(handleSettled, 130);
      }
    };

    const onScrollEnd = () => handleSettled();

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", onScrollEnd);
    }

    return () => {
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", onScrollEnd);
      }
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, [handleSettled]);

  return (
    <section
      id="tips"
      aria-roledescription="carousel"
      aria-label="Travel tips, safety and cultural etiquette"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.22em]"
              style={{ color: "var(--accent-secondary)" }}
            >
              Field Notes &amp; Etiquette
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Wisdom from the Road
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              aria-label="Previous travel tip"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
                touchAction: "manipulation",
              }}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              aria-label="Next travel tip"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
                touchAction: "manipulation",
              }}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        <div
          ref={trackRef}
          role="group"
          aria-label="Travel tip slides"
          className="tips-carousel-track mt-8 gap-5 pb-2"
          style={{ touchAction: "manipulation" }}
        >
          {TRAVEL_TIPS.map((tip, idx) => (
            <article
              key={tip.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${TRAVEL_TIPS.length}`}
              className="w-full shrink-0 snap-center rounded-3xl border p-7 sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.85rem)]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--accent-secondary-soft)",
                    color: "var(--accent-secondary)",
                  }}
                >
                  {tip.tag}
                </span>
                <Quote
                  className="h-5 w-5 opacity-45"
                  style={{ color: "var(--accent-gold)" }}
                  aria-hidden="true"
                />
              </div>

              <h3
                className="mt-5 text-xl font-bold"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                {tip.title}
              </h3>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                “{tip.quote}”
              </p>

              <div
                className="mt-6 border-t pt-4 text-xs"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-muted)",
                }}
              >
                <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  {tip.author}
                </p>
                <p>{tip.region}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="visually-hidden" role="status" aria-live="polite">
          {statusText}
        </p>

        <nav
          aria-label="Choose a travel tip"
          className="mt-6 flex items-center justify-center gap-2.5"
        >
          {TRAVEL_TIPS.map((tip, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={tip.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Go to tip ${idx + 1}: ${tip.title}`}
                aria-current={isActive ? "true" : undefined}
                className="relative flex min-h-[24px] min-w-[24px] items-center justify-center cursor-pointer"
              >
                <span
                  className="block rounded-full transition-all"
                  style={{
                    width: isActive ? "24px" : "8px",
                    height: "8px",
                    backgroundColor: isActive
                      ? "var(--accent-primary)"
                      : "var(--border-strong)",
                    outline: isActive ? "2px solid var(--accent-primary)" : "none",
                    outlineOffset: "2px",
                  }}
                />
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
