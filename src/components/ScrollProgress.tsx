"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Thin gold line fixed at the very top of every page that fills left to
// right as the person scrolls. Lives in the root layout, so every page
// (including future ones) gets it. Decorative only, hence aria-hidden.
//
// Cheap on purpose: scroll events only schedule one animation frame, and
// the bar moves with a transform (no layout work). A ResizeObserver
// recalculates when the page gets taller or shorter (filters opening,
// content loading) and the line hides itself on pages too short to scroll.
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 1) {
        bar.style.opacity = "0";
        bar.style.transform = "scaleX(0)";
        return;
      }
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.opacity = "1";
      bar.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(document.documentElement);
    observer.observe(document.body);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // A new page starts at the top: reset, then measure the new page.
  useEffect(() => {
    const bar = ref.current;
    if (bar) bar.style.transform = "scaleX(0)";
    const frame = requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && scrollable > 1) {
        bar.style.opacity = "1";
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / scrollable))})`;
      } else if (bar) {
        bar.style.opacity = "0";
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}
