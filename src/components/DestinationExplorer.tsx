"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Coins, MapPin, Search, Sparkles, X } from "lucide-react";
import {
  CATEGORIES,
  DESTINATIONS,
  type Destination,
  type DestinationCategory,
} from "@/data/destinations";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { SafarImage } from "./SafarImage";

interface DestinationExplorerProps {
  highlightedId: string | null;
  onHighlight: (id: string | null) => void;
  onSelectDestination: (destination: Destination) => void;
}

export function DestinationExplorer({
  highlightedId,
  onHighlight,
  onSelectDestination,
}: DestinationExplorerProps) {
  const [category, setCategory] = useState<"All" | DestinationCategory>("All");
  const [query, setQuery] = useState("");
  const reducedMotion = useReducedMotionSafe();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((dest) => {
      const matchesCat = category === "All" || dest.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        dest.name.toLowerCase().includes(q) ||
        dest.region.toLowerCase().includes(q) ||
        dest.description.toLowerCase().includes(q) ||
        dest.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <section
      id="destinations"
      className="py-16 sm:py-24"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p
              className="text-xs font-bold uppercase tracking-[0.22em]"
              style={{ color: "var(--accent-secondary)" }}
            >
              Destination Explorer
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Ten Timeless Corners of Pakistan
            </h2>
            <p
              className="mt-2 text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Filter by landscape or search a valley, monument, or coast. Click any
              card to inspect highlights, seasons, and PKR budgets.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full lg:max-w-xs">
            <label htmlFor="destination-search" className="visually-hidden">
              Search destinations
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
              aria-hidden="true"
            />
            <input
              id="destination-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Hunza, Lahore, K2, beach..."
              className="w-full rounded-full border py-2.5 pl-10 pr-9 text-sm transition-colors"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear destination search"
                className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Category Filter Chips */}
        <div
          role="group"
          aria-label="Filter destinations by category"
          className="mt-7 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className="rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-all min-h-[38px] cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "var(--accent-primary)"
                    : "var(--bg-elevated)",
                  borderColor: active
                    ? "var(--accent-primary)"
                    : "var(--border-strong)",
                  color: active
                    ? "var(--accent-primary-text)"
                    : "var(--text-secondary)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div
            className="mt-10 rounded-3xl border p-10 text-center"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <p className="text-base font-semibold">
              No destinations match &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="mt-4 rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-primary-text)",
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dest, idx) => {
              const isHighlighted = highlightedId === dest.id;
              return (
                <motion.article
                  key={dest.id}
                  id={`dest-card-${dest.id}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: reducedMotion ? 0 : Math.min(idx * 0.05, 0.25),
                  }}
                  whileHover={
                    reducedMotion
                      ? undefined
                      : { y: -6, rotateX: 1.5, rotateY: -1.5 }
                  }
                  onMouseEnter={() => onHighlight(dest.id)}
                  onMouseLeave={() => onHighlight(null)}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border transition-all"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: isHighlighted
                      ? "var(--accent-primary)"
                      : "var(--border-subtle)",
                    boxShadow: isHighlighted
                      ? "0 0 0 2px var(--accent-primary), var(--shadow-float)"
                      : "var(--shadow-card)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDestination(dest)}
                    aria-label={`Open details for ${dest.name}, ${dest.region}`}
                    className="flex h-full flex-col text-left cursor-pointer"
                  >
                    <div className="relative h-52 w-full overflow-hidden">
                      <SafarImage
                        src={dest.image}
                        alt={`${dest.name} scenic view`}
                        title={dest.name}
                        gradient={dest.fallbackGradient}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background: "var(--image-scrim)",
                        }}
                      />
                      <span
                        className="absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md"
                        style={{
                          backgroundColor: "var(--bg-glass)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {dest.category}
                      </span>
                      {isHighlighted && (
                        <span
                          className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                          style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--accent-primary-text)",
                          }}
                        >
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Selected on Map
                        </span>
                      )}
                      <p
                        className="absolute bottom-3 left-4 right-4 flex items-center gap-1 text-xs font-medium"
                        style={{ color: "var(--on-media-text)" }}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {dest.region}
                      </p>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <h3
                        className="text-xl font-bold"
                        style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                      >
                        {dest.name}
                      </h3>
                      <p
                        className="mt-2 line-clamp-2 text-sm leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {dest.description}
                      </p>

                      <div
                        className="mt-auto pt-4 space-y-1.5 border-t text-xs"
                        style={{
                          marginTop: "1rem",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-muted)",
                        }}
                      >
                        <p className="flex items-center gap-1.5">
                          <Calendar
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: "var(--accent-primary)" }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{dest.bestSeason}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Coins
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: "var(--accent-secondary)" }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{dest.budgetRangePKR}</span>
                        </p>
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
