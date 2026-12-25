import type { ReactNode } from "react";

/** A plain gold border around a Recommended card. */
export default function ChoiceBeam({ active, children }: { active: boolean; children: ReactNode }) {
  if (!active) return children;
  return (
    <div className="choice-shell h-full">
      <div className="choice-ring">{children}</div>
    </div>
  );
}
