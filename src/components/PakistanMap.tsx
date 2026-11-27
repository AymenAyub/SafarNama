"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { DESTINATIONS, type Destination } from "@/data/destinations";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

interface PakistanMapProps {
  highlightedId: string | null;
  onHighlight: (id: string | null) => void;
  onSelectDestination: (destination: Destination) => void;
}

export function PakistanMap({
  highlightedId,
  onHighlight,
  onSelectDestination,
}: PakistanMapProps) {
  const reducedMotion = useReducedMotionSafe();
  const [pinnedId, setPinnedId] = useState<string>("hunza");

  const activeId = highlightedId ?? pinnedId;
  const activeDest =
    DESTINATIONS.find((d) => d.id === activeId) ?? DESTINATIONS[0];

  const handlePinClick = (dest: Destination) => {
    setPinnedId(dest.id);
    onHighlight(dest.id);
    const card = document.getElementById(`dest-card-${dest.id}`);
    if (card) {
      card.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }
  };

  return (
    <section
      id="map"
      className="border-y py-16 sm:py-24"
      style={{
        backgroundColor: "var(--bg-secondary)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p
            className="text-xs font-bold uppercase tracking-[0.22em]"
            style={{ color: "var(--accent-secondary)" }}
          >
            Interactive Atlas
          </p>
          <h2
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Chart Your Route Across Pakistan
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Hover or click any pin on the map to highlight its destination card
            and preview season and budget intel.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Stylized SVG Map */}
          <div
            className="relative overflow-hidden rounded-3xl border p-4 sm:p-6 lg:col-span-7"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <svg
              viewBox="0 0 600 680"
              role="img"
              aria-label="Interactive map of Pakistan with 10 destination pins"
              className="mx-auto h-auto w-full max-w-[520px]"
            >
              <defs>
                <pattern
                  id="map-grid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>

              <rect width="600" height="680" rx="24" fill="url(#map-grid)" />

              {/* Stylized Pakistan silhouette */}
              <path
                d="M 390 48 L 478 52 L 525 102 L 495 142 L 442 152 L 424 198 L 456 248 L 434 298 L 386 346 L 348 418 L 318 486 L 298 552 L 266 594 L 222 596 L 166 576 L 104 584 L 54 562 L 62 496 L 94 428 L 138 386 L 154 328 L 194 282 L 234 248 L 262 192 L 304 148 L 328 104 L 368 78 Z"
                fill="var(--map-land)"
                stroke="var(--map-stroke)"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Indus River stylized ribbon */}
              <path
                d="M 480 120 Q 410 155 362 210 T 308 355 T 268 475 T 236 588"
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="2.2"
                strokeDasharray="5 5"
                opacity="0.55"
              />

              {/* Arabian Sea coastline accent */}
              <path
                d="M 54 598 Q 140 618 228 614 T 320 606"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="2"
                opacity="0.45"
              />
              <text
                x="145"
                y="640"
                fill="var(--text-muted)"
                fontSize="12"
                letterSpacing="3"
                fontWeight="600"
              >
                ARABIAN SEA
              </text>

              {/* Compass motif */}
              <g transform="translate(88 94)" opacity="0.65">
                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 0 -18 L 5 0 L 0 18 L -5 0 Z"
                  fill="var(--accent-primary)"
                />
                <text
                  x="-4"
                  y="-28"
                  fill="var(--text-muted)"
                  fontSize="10"
                  fontWeight="700"
                >
                  N
                </text>
              </g>

              {/* Destination Pins */}
              {DESTINATIONS.map((dest) => {
                const isActive = activeDest.id === dest.id;
                return (
                  <g
                    key={dest.id}
                    transform={`translate(${dest.mapCoords.x}, ${dest.mapCoords.y})`}
                    className="cursor-pointer"
                  >
                    {isActive && !reducedMotion && (
                      <circle
                        r="18"
                        fill="var(--accent-primary)"
                        opacity="0.24"
                      >
                        <animate
                          attributeName="r"
                          values="10;20;10"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0.35;0.08;0.35"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}

                    <g
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${dest.name} (${dest.region})`}
                      aria-pressed={isActive}
                      onMouseEnter={() => {
                        setPinnedId(dest.id);
                        onHighlight(dest.id);
                      }}
                      onClick={() => handlePinClick(dest)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handlePinClick(dest);
                        }
                      }}
                    >
                      <circle
                        r="14"
                        fill="transparent"
                      />
                      <circle
                        r={isActive ? 8 : 5.5}
                        fill={
                          isActive
                            ? "var(--accent-primary)"
                            : "var(--accent-secondary)"
                        }
                        stroke="var(--bg-elevated)"
                        strokeWidth="2.5"
                      />
                      <text
                        x={dest.mapCoords.x > 400 ? -12 : 12}
                        y={4}
                        textAnchor={dest.mapCoords.x > 400 ? "end" : "start"}
                        fontSize={isActive ? "12" : "10.5"}
                        fontWeight={isActive ? "700" : "600"}
                        fill="var(--text-primary)"
                        style={{ pointerEvents: "none" }}
                      >
                        {dest.name.replace(" (Clifton & Hawke's Bay)", "").replace(" & Walled City", "")}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Pin Inspector + Quick Selector */}
          <div className="space-y-5 lg:col-span-5">
            <div
              className="rounded-3xl border p-6 sm:p-7"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--accent-secondary-soft)",
                    color: "var(--accent-secondary)",
                  }}
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeDest.category}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  {activeDest.elevationOrEra}
                </span>
              </div>

              <h3
                className="mt-4 text-2xl font-bold"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                {activeDest.name}
              </h3>
              <p
                className="mt-1 flex items-center gap-1.5 text-xs font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {activeDest.region}
              </p>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {activeDest.description}
              </p>

              <div
                className="mt-5 grid grid-cols-1 gap-2 rounded-2xl border p-4 text-xs sm:grid-cols-2"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div>
                  <span className="font-semibold" style={{ color: "var(--text-muted)" }}>
                    Best Season
                  </span>
                  <p className="mt-0.5 font-medium" style={{ color: "var(--text-primary)" }}>
                    {activeDest.bestSeason}
                  </p>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: "var(--text-muted)" }}>
                    Est. Budget
                  </span>
                  <p className="mt-0.5 font-medium" style={{ color: "var(--text-primary)" }}>
                    {activeDest.budgetRangePKR}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectDestination(activeDest)}
                className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                Open Full Guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Accessible pill list for keyboard / quick pin switching */}
            <div className="flex flex-wrap gap-2" aria-label="Map destination pins">
              {DESTINATIONS.map((dest) => {
                const selected = activeDest.id === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => handlePinClick(dest)}
                    aria-pressed={selected}
                    className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected
                        ? "var(--accent-primary)"
                        : "var(--bg-elevated)",
                      borderColor: selected
                        ? "var(--accent-primary)"
                        : "var(--border-subtle)",
                      color: selected
                        ? "var(--accent-primary-text)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {dest.name.replace(" (Clifton & Hawke's Bay)", "").replace(" & Walled City", "")}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
