"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The homepage hero's background: three slow aurora blobs, a faint glowing
// grid and a flat, sideways line that draws itself once — all CSS/SVG, no WebGL, no
// animation library. Everything that moves animates only `transform` and
// `opacity`, so a mid-range phone composites it without repainting.
//
// The one bit of JS here is an IntersectionObserver that adds
// `is-offscreen` once the hero has scrolled out of view, which pauses the
// blob animations (see .aurora-blob in globals.css). Reduced-motion users
// get the same composition, perfectly still — handled in CSS, so nothing
// here ever has to decide what the visitor can tolerate.

// A synthetic line, fixed (not random) so the HTML is identical on
// every build and there's nothing to hydrate. Purely decorative.
// It wanders sideways and ends about where it started: an "up and to the
// right" line on a trading site reads as a promise of gains.
const LINE_POINTS = [
  [0, 200], [60, 186], [120, 204], [180, 176], [240, 192], [300, 214], [360, 196], [420, 170],
  [480, 188], [540, 210], [600, 194], [660, 166], [720, 182], [780, 206], [840, 190], [900, 172],
  [960, 198], [1020, 214], [1080, 192], [1140, 180], [1200, 196],
];
const LINE_PATH = LINE_POINTS.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
const AREA_PATH = `${LINE_PATH} L1200 340 L0 340 Z`;

export default function AuroraHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => el.classList.toggle("is-offscreen", !entry.isIntersecting),
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="hero-heading" className="aurora-hero relative">
      <div aria-hidden="true" className="aurora-bleed pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden">
      <div aria-hidden="true" className="aurora-layer absolute inset-0">
        <span className="aurora-blob aurora-blob-a" />
        <span className="aurora-blob aurora-blob-b" />
        <span className="aurora-blob aurora-blob-c" />
        <span className="hero-grid absolute inset-0" />
        <svg viewBox="0 0 1200 340" preserveAspectRatio="none" className="hero-line absolute inset-x-0 bottom-0 h-[46%] w-full">
          <defs>
            <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={AREA_PATH} fill="url(#hero-area)" className="hero-line-area" />
          <path d={LINE_PATH} fill="none" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="hero-line-path" />
          <circle cx="1200" cy="196" r="5" fill="var(--color-gold-bright)" className="hero-line-dot" />
        </svg>
        <span className="hero-fade absolute inset-x-0 bottom-0 h-40" />
      </div>
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}

/** Splits a headline into words that rise into place one after another.
 *  Words are never fully transparent (they start at 35% opacity), so the
 *  text is painted — and counts as rendered — from the very first frame. */
export function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={`hero-words ${className}`}>
      {words.map((word, i) => (
        // The space sits BETWEEN the inline-block spans (a real text node),
        // so the browser can wrap the headline on a narrow phone.
        <span key={`${word}-${i}`}>
          <span className="hero-word" style={{ "--i": i } as React.CSSProperties}>
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
