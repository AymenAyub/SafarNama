"use client";

import Image from "next/image";
import { useState } from "react";
import { Mountain } from "lucide-react";

interface SafarImageProps {
  src: string;
  alt: string;
  title: string;
  gradient?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function SafarImage({
  src,
  alt,
  title,
  gradient = "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
  className = "",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
}: SafarImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center ${className}`}
        style={{
          background: gradient,
          color: "var(--accent-primary-text)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, currentColor 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <Mountain className="relative h-9 w-9 opacity-90" aria-hidden="true" />
        <span
          className="relative mt-2 text-sm font-semibold tracking-wide opacity-95"
          style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
        >
          {title}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
