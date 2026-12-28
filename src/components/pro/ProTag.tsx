"use client";

import { usePro } from "@/components/pro/ProProvider";

/** The small gold "PRO" mark. On an avatar the button's own label says it, so it is hidden from screen readers. */
export default function ProTag({ onAvatar = false, className = "" }: { onAvatar?: boolean; className?: string }) {
  return (
    <span aria-hidden={onAvatar || undefined} className={`pro-tag ${onAvatar ? "pro-tag-avatar" : ""} ${className}`}>
      Pro
    </span>
  );
}

/** "My Hub [PRO]" in the page heading, only for people on Pro. */
export function ProTitleTag() {
  const { pro } = usePro();
  return pro ? <ProTag className="pro-tag-title" /> : null;
}
