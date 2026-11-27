"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Calendar, Coins, Compass, Send, Sparkles } from "lucide-react";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const INTEREST_OPTIONS = [
  "Mountains & Lakes",
  "Mughal & Ancient Heritage",
  "Family-Friendly",
  "Food & Bazaars",
  "Coast & Beaches",
  "Photography & Stargazing",
];

const SEASON_OPTIONS = [
  "Spring (Mar – May)",
  "Summer (Jun – Aug)",
  "Autumn (Sep – Nov)",
  "Winter (Dec – Feb)",
];

const BUDGET_OPTIONS = [
  "Under PKR 35,000 (Backpacker)",
  "PKR 35,000 – 75,000 (Comfort)",
  "PKR 75,000 – 150,000 (Boutique)",
  "PKR 150,000+ (Private Luxury)",
];

export function TripPlannerSection({
  onSubmitPlan,
}: {
  onSubmitPlan: (prompt: string) => void;
}) {
  const reducedMotion = useReducedMotionSafe();
  const [days, setDays] = useState("5");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [season, setSeason] = useState(SEASON_OPTIONS[0]);
  const [interests, setInterests] = useState<string[]>([
    "Mountains & Lakes",
    "Food & Bazaars",
  ]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const chosenInterests =
      interests.length > 0 ? interests.join(", ") : "sightseeing and local food";

    const prompt = `Plan a ${days}-day Pakistan trip in ${season} with a budget of ${budget}. My interests are: ${chosenInterests}. Suggest matching destinations from your guide, day-by-day route ideas, PKR cost breakdown, and key travel tips.`;
    onSubmitPlan(prompt);
  };

  return (
    <section
      id="planner"
      className="py-16 sm:py-24"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border p-6 sm:p-10"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-float)",
          }}
        >
          <div className="max-w-2xl">
            <p
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em]"
              style={{ color: "var(--accent-secondary)" }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Tailored Itinerary Builder
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Plan My Trip with Musafir
            </h2>
            <p
              className="mt-2 text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Pick your days, PKR budget, season, and interests. Musafir will open
              right away with a grounded itinerary built from Safarnama&apos;s
              Pakistan guide.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="planner-days"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Trip Duration (Days)
                </label>
                <input
                  id="planner-days"
                  type="number"
                  min={1}
                  max={21}
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="planner-budget"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                  Budget (PKR)
                </label>
                <select
                  id="planner-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="planner-season"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Preferred Season
                </label>
                <select
                  id="planner-season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {SEASON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset>
              <legend
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--text-secondary)" }}
              >
                Interests
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleInterest(item)}
                      className="rounded-full border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer"
                      style={{
                        backgroundColor: selected
                          ? "var(--accent-primary)"
                          : "var(--bg-primary)",
                        borderColor: selected
                          ? "var(--accent-primary)"
                          : "var(--border-strong)",
                        color: selected
                          ? "var(--accent-primary-text)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-md transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Generate Itinerary in Musafir Chat
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
