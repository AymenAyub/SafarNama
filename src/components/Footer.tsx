import { Compass, Heart } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Footer() {
  return (
    <footer
      className="border-t py-12"
      style={{
        backgroundColor: "var(--bg-secondary)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <Compass
                className="h-6 w-6"
                style={{ color: "var(--accent-primary)" }}
                aria-hidden="true"
              />
              <span
                className="text-xl font-bold"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Safarnama
              </span>
            </div>
            <p
              className="mt-2 max-w-md text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              An interactive travel chronicle across Pakistan — from the Karakoram
              giants to the Indus Delta and Mughal courtyards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <nav aria-label="Footer" className="flex flex-wrap gap-5 text-sm">
              <a
                href="#destinations"
                className="font-medium hover:underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Destinations
              </a>
              <a
                href="#map"
                className="font-medium hover:underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Pakistan Map
              </a>
              <a
                href="#planner"
                className="font-medium hover:underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Plan My Trip
              </a>
              <a
                href="#tips"
                className="font-medium hover:underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Travel Tips
              </a>
            </nav>

            <ThemeToggle showLabel />
          </div>
        </div>

        <div
          className="mt-8 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          <p className="inline-flex items-center gap-1.5">
            Crafted with{" "}
            <Heart
              className="h-3.5 w-3.5 inline"
              style={{ color: "var(--accent-secondary)" }}
              aria-hidden="true"
            />{" "}
            for travelers exploring Pakistan. Budgets in PKR are seasonal estimates.
          </p>
          <p>Din &amp; Raat themes · Powered by Next.js &amp; Groq</p>
        </div>
      </div>
    </footer>
  );
}
