"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "#destinations", label: "Destinations" },
  { href: "#map", label: "Map" },
  { href: "#planner", label: "Plan My Trip" },
  { href: "#tips", label: "Travel Tips" },
];

export function Navbar({ onOpenChat }: { onOpenChat?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()");

    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!supportsScrollTimeline && progressRef.current) {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
        progressRef.current.style.transform = `scaleX(${pct})`;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-shadow duration-300"
      style={{
        backgroundColor: "var(--bg-glass)",
        borderColor: "var(--border-subtle)",
        boxShadow: scrolled ? "var(--shadow-card)" : "none",
      }}
    >
      {/* Scroll progress bar */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress-native absolute bottom-0 left-0 h-[3px] w-full origin-left"
        style={{
          background:
            "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-gold))",
          transform: "scaleX(0)",
        }}
      />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="group inline-flex items-center gap-2.5 rounded-lg py-1 pr-2"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-transform group-hover:rotate-12"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            <Compass
              className="h-5 w-5"
              style={{ color: "var(--accent-primary)" }}
              aria-hidden="true"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span
              className="text-lg font-bold tracking-tight"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Safarnama
            </span>
            <span
              className="text-[10px] uppercase tracking-[0.2em]"
              style={{ color: "var(--text-muted)" }}
            >
              Pakistan
            </span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-primary-text)",
              }}
            >
              Ask Musafir
            </button>
          )}
          <ThemeToggle showLabel />

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border md:hidden cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
              color: "var(--text-primary)",
            }}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t px-4 py-3 md:hidden"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {link.label}
                </a>
              </li>
            ))}
            {onOpenChat && (
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenChat();
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-primary-text)",
                  }}
                >
                  Ask Musafir AI Guide
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
