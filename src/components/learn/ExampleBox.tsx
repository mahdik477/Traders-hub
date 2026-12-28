import type { ReactNode } from "react";

// A worked scenario, pulled visually out of the surrounding prose — "here's
// what that actually looks like with numbers" rather than another abstract
// paragraph. Always says plainly that the numbers are made up.
export default function ExampleBox({ title = "Example", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      <p className="text-lg font-bold text-foreground">{title}</p>
      <div className="mt-2.5 space-y-2 text-base leading-relaxed text-foreground/90">{children}</div>
    </div>
  );
}
