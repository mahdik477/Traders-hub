"use client";

import { useState } from "react";
import { useProgress } from "@/lib/progress-store";

// The 9 Learn parts as numbered stops. Each stop is a real link. Hover fills
// the circle; a part marked done (the button at the end of that lesson)
// stays filled green with a tick. Progress is the shared browser store.
export default function MiniCurriculumPath({
  topics,
}: {
  topics: { slug: string; shortTitle: string; readMinutes: number }[];
}) {
  const doneIds = new Set(useProgress().filter((entry) => entry.kind === "learn").map((entry) => entry.id));
  const [hot, setHot] = useState<number | null>(null);
  const n = topics.length;
  const width = 320;
  const height = 150;
  const pad = 24;
  const points = topics.map((topic, index) => {
    const x = pad + (index * (width - pad * 2)) / (n - 1);
    const y = height / 2 + Math.sin(index * 0.9) * 28;
    return { ...topic, x, y, index };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="learn-path h-full w-full" aria-label="The 9-part Learn course">
      <path d={path} fill="none" stroke="var(--color-border-strong)" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      {points.map((point) => {
        const done = doneIds.has(point.slug);
        const label = `Part ${point.index + 1}, ${point.shortTitle}${done ? ", completed" : ""}`;
        return (
          <a
            key={point.slug}
            href={`/learn/${point.slug}`}
            className="learn-stop"
            aria-label={label}
            onMouseEnter={() => setHot(point.index)}
            onMouseLeave={() => setHot(null)}
            onFocus={() => setHot(point.index)}
            onBlur={() => setHot(null)}
          >
            <title>{point.shortTitle}</title>
            <circle cx={point.x} cy={point.y} r="16" className="learn-stop-hit" />
            <circle cx={point.x} cy={point.y} r="11" className={`learn-stop-ring${done ? " is-done" : ""}`} />
            {done ? (
              <path
                d="M-4.2 0.4  -1.1 3.4  4.4 -2.6"
                transform={`translate(${point.x} ${point.y})`}
                className="learn-stop-tick"
              />
            ) : (
              <text x={point.x} y={point.y + 3.5} textAnchor="middle" className="learn-stop-num">
                {point.index + 1}
              </text>
            )}
          </a>
        );
      })}
      {hot != null && points[hot] && <PathTip point={points[hot]} width={width} />}
    </svg>
  );
}

function PathTip({
  point,
  width,
}: {
  point: { x: number; y: number; shortTitle: string };
  width: number;
}) {
  const label = point.shortTitle.length > 18 ? `${point.shortTitle.slice(0, 17)}…` : point.shortTitle;
  const box = 100;
  const x = Math.min(Math.max(point.x - box / 2, 4), width - box - 4);
  return (
    <g className="learn-stop-tip is-on" aria-hidden="true">
      <rect x={x} y={point.y - 40} width={box} height="22" rx="5" className="fill-surface-2 stroke-border" strokeWidth="1" />
      <text x={x + box / 2} y={point.y - 25} textAnchor="middle" className="fill-foreground font-mono text-[7.5px] font-semibold">
        {label}
      </text>
    </g>
  );
}
