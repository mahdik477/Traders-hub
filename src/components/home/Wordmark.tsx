"use client";

import { useEffect, useRef } from "react";
import styles from "./home.module.css";

type Rgb = [number, number, number];
const DEEP: Rgb = [122, 80, 14];
const GOLD: Rgb = [233, 185, 73];
const LIGHT: Rgb = [255, 243, 208];

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * k),
  Math.round(a[1] + (b[1] - a[1]) * k),
  Math.round(a[2] + (b[2] - a[2]) * k),
];

/**
 * The site name, drawn as gold vertical bars with a light moving across them.
 * Thin lines run down from the menu bar and turn into the bars, so the name
 * hangs from the top of the page instead of starting abruptly.
 * The canvas is decoration: the page's real <h1> sits next to it. Bars rise
 * once, then only the light moves. It stops when off screen, in a hidden tab
 * or under reduced motion.
 */
export default function Wordmark({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const mask = document.createElement("canvas");
    const maskCtx = mask.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || !maskCtx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim() || "sans-serif";
    let width = 0;
    let height = 0;
    let textWidth = 0;
    let count = 0;
    /** Where the letters start under each bar, in px. */
    let tops: number[] = [];
    let started = performance.now();
    let pointer: number | null = null;
    let light = 0.2;
    let frame = 0;
    let visible = true;
    let stopped = false;

    const draw = (now: number) => {
      if (!width || !height || !mask.width) return;
      const ratio = canvas.width / width;
      const step = textWidth / count;
      const seconds = (now - started) / 1000;
      const goal = pointer ?? 0.5 + 0.42 * Math.sin(seconds * 0.45 - 1);
      light += (goal - light) * (still ? 1 : 0.05);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < count; i++) {
        const at = (i + 0.5) / count;
        const rise = still ? 1 : Math.max(0, Math.min(1, (seconds - at * 0.7) / 0.9));
        const tall = height * (1 - (1 - rise) ** 4);
        const glow = Math.exp(-((at - light) ** 2) / 0.028);
        const colour = glow < 0.5 ? mix(DEEP, GOLD, 0.42 + glow * 1.16) : mix(GOLD, LIGHT, (glow - 0.5) * 1.7);
        ctx.fillStyle = `rgb(${colour.join(",")})`;
        ctx.fillRect(i * step, height - tall, step * 0.8, tall);
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.fillRect(i * step + step * 0.55, height - tall, step * 0.25, tall);
      }
      ctx.globalCompositeOperation = "destination-in";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(mask, 0, 0);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      tops.forEach((top, i) => {
        const at = (i + 0.5) / count;
        const drop = still ? 1 : 1 - (1 - Math.max(0, Math.min(1, (seconds - at * 0.7) / 0.9))) ** 4;
        const glow = Math.exp(-((at - light) ** 2) / 0.028);
        const fade = ctx.createLinearGradient(0, 0, 0, top);
        fade.addColorStop(0, "rgba(233,185,73,0.04)");
        fade.addColorStop(1, `rgba(${mix(GOLD, LIGHT, glow).join(",")},${0.4 + glow * 0.5})`);
        ctx.fillStyle = fade;
        ctx.fillRect(i * step + step * 0.4 - 0.5, 0, 1, top * drop);
      });
    };

    const loop = (now: number) => {
      frame = 0;
      draw(now);
      run();
    };
    const run = () => {
      if (!still && !stopped && visible && !document.hidden && !frame) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      for (const target of [canvas, mask]) {
        target.width = Math.round(width * ratio);
        target.height = Math.round(height * ratio);
      }
      maskCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      maskCtx.font = `700 200px ${family}`;
      const box = maskCtx.measureText(text);
      const w = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
      const h = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
      // The space above the letters is where the lines hang (--drop in the CSS).
      const room = height - (parseFloat(getComputedStyle(canvas).getPropertyValue("--drop")) || 0);
      const scale = Math.min(width / w, room / h);
      maskCtx.font = `700 ${200 * scale}px ${family}`;
      maskCtx.fillText(text, box.actualBoundingBoxLeft * scale, box.actualBoundingBoxAscent * scale + (height - h * scale));
      textWidth = w * scale;
      count = Math.round(Math.max(46, Math.min(120, textWidth / 11)));
      const { data } = maskCtx.getImageData(0, 0, mask.width, mask.height);
      tops = Array.from({ length: count }, (_, i) => {
        const x = Math.min(mask.width - 1, Math.round((i + 0.4) * (textWidth / count) * ratio));
        let y = 0;
        while (y < mask.height && data[(y * mask.width + x) * 4 + 3] < 128) y++;
        // No letter under this bar (the gap between two letters): no line.
        return y === mask.height ? 0 : y / ratio;
      });
      draw(performance.now());
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = (event.clientX - box.left) / textWidth;
    };
    const onLeave = () => {
      pointer = null;
    };

    const sizes = new ResizeObserver(resize);
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onLeave);
    document.addEventListener("visibilitychange", run);

    // Wait for the heading font, so the letters are never drawn in a fallback.
    const begin = () => {
      if (stopped) return;
      started = performance.now();
      sizes.observe(canvas);
      views.observe(canvas);
      run();
    };
    document.fonts.load(`700 200px ${family}`, text).then(begin, begin);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
      document.removeEventListener("visibilitychange", run);
    };
  }, [text]);

  return <canvas ref={ref} aria-hidden="true" className={styles.mark} />;
}
