"use client";

import { OPEN_SEARCH_EVENT } from "@/components/BottomNav";
import { SearchIcon } from "@/components/icons";
import styles from "./home.module.css";

/** Opens the site-wide search dialog (SiteSearch.tsx), the same one as Ctrl+K. */
export default function HomeSearch() {
  return (
    <button
      type="button"
      className={styles.search}
      onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
      aria-keyshortcuts="Control+K Meta+K"
    >
      <SearchIcon className={styles.searchIcon} />
      <span>Search firms, brokers, courses…</span>
    </button>
  );
}
