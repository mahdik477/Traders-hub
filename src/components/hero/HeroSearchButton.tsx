"use client";

import { useEffect, useState } from "react";
import { OPEN_SEARCH_EVENT } from "@/components/BottomNav";
import { SearchIcon } from "@/components/icons";

// The big search box in the hero. It looks like an input but is a button:
// pressing it opens the real site-wide search dialog (SiteSearch.tsx, the
// same one behind Ctrl+K), so there's one search on the site, not two.

export default function HeroSearchButton() {
  const [mac, setMac] = useState(false);

  useEffect(() => {
    // Platform sniff for the shortcut hint, browser-only.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
      aria-label="Search the site"
      aria-keyshortcuts="Control+K Meta+K"
      className="flex h-14 w-full items-center gap-3 rounded-lg border border-border-strong bg-surface px-4 text-left transition-colors hover:border-accent focus-visible:border-accent"
    >
      <SearchIcon className="size-5 shrink-0 text-subtle" />
      <span className="min-w-0 flex-1 truncate text-base text-muted" aria-hidden="true">
        Search a firm, broker, course or strategy
      </span>
      <kbd className="hidden shrink-0 rounded-lg border border-border-strong bg-surface-2 px-2 py-1 font-mono text-xs text-subtle sm:inline">
        {mac ? "⌘" : "Ctrl"} K
      </kbd>
    </button>
  );
}
