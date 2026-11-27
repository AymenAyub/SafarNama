"use client";

import { useEffect, useRef } from "react";
import { Calendar, CheckCircle2, Coins, MapPin, MessageSquareHeart, X } from "lucide-react";
import type { Destination } from "@/data/destinations";
import { SafarImage } from "./SafarImage";

interface DestinationModalProps {
  destination: Destination | null;
  onClose: () => void;
  onAskMusafir: (prompt: string) => void;
}

export function DestinationModal({
  destination,
  onClose,
  onAskMusafir,
}: DestinationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (destination) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [destination]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for browsers without native <dialog closedby="any">
    let cleanupFallback = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="destination-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-3xl border p-0 shadow-2xl open:flex open:flex-col max-h-[90dvh] overflow-hidden"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
        color: "var(--text-primary)",
        boxShadow: "var(--shadow-float)",
      }}
    >
      {destination && (
        <>
          <div className="relative h-56 w-full shrink-0 sm:h-64">
            <SafarImage
              src={destination.image}
              alt={`${destination.name} in ${destination.region}`}
              title={destination.name}
              gradient={destination.fallbackGradient}
              sizes="(max-width: 768px) 100vw, 680px"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: "var(--image-scrim)",
              }}
            />

            <form method="dialog" className="absolute right-4 top-4">
              <button
                type="submit"
                autoFocus
                aria-label={`Close ${destination.name} details`}
                className="flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-glass)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-primary)",
                }}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>

            <div
              className="absolute bottom-4 left-5 right-5"
              style={{ color: "var(--on-media-text)" }}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <span
                  className="rounded-full px-2.5 py-0.5 backdrop-blur-sm"
                  style={{ backgroundColor: "var(--on-media-pill)" }}
                >
                  {destination.category}
                </span>
                <span className="opacity-90">{destination.elevationOrEra}</span>
              </div>
              <h1
                id="destination-modal-title"
                className="mt-1.5 text-2xl font-bold sm:text-3xl"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                {destination.name}
              </h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs opacity-90 sm:text-sm">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {destination.region}
              </p>
            </div>
          </div>

          <div className="overflow-y-auto p-6 sm:p-7 space-y-6">
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              {destination.description}
            </p>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <p
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--accent-primary)" }}
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Best Season
                </p>
                <p
                  className="mt-1.5 text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {destination.bestSeason}
                </p>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <p
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--accent-secondary)" }}
                >
                  <Coins className="h-4 w-4" aria-hidden="true" />
                  Estimated Budget
                </p>
                <p
                  className="mt-1.5 text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {destination.budgetRangePKR}
                </p>
              </div>
            </div>

            <div>
              <h2
                className="text-sm font-bold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Top 3 Highlights
              </h2>
              <ul className="mt-3 space-y-2.5">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-snug"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--accent-primary)" }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <button
                type="button"
                onClick={() => {
                  const name = destination.name;
                  onClose();
                  onAskMusafir(
                    `Give me a practical travel guide for ${name}: how to reach, food to try, safety tips, and nearby places.`
                  );
                }}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
                Ask Musafir about {destination.name}
              </button>

              <form method="dialog">
                <button
                  type="submit"
                  className="rounded-full border px-4 py-2 text-sm font-medium cursor-pointer"
                  style={{
                    borderColor: "var(--border-strong)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Close
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
