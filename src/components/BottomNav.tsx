"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  Bitcoin,
  Bookmark,
  BookOpen,
  Compass,
  Crown,
  GraduationCap,
  Home,
  Landmark,
  LayoutGrid,
  LineChart,
  Radio,
  Search,
  Shield,
  Tag,
  Wrench,
  X,
} from "lucide-react";
import { sections } from "@/lib/sections";

// Phone-only bottom bar (hidden from md up, where the header nav is in
// reach). Four stops: Home, Learn, My Hub and Explore, which opens a sheet
// with every other section, so no single section is favoured. Sits above the
// iOS home indicator via the safe-area inset; .site-footer and the compare
// trays leave room for it through --bottom-nav-height (see globals.css).

export const OPEN_SEARCH_EVENT = "tradox:open-search";

type Icon = ComponentType<{ className?: string }>;
type NavLink = { href: string; label: string; icon: Icon };

const within = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

const TABS: (NavLink & { match: (p: string) => boolean })[] = [
  { href: "/", label: "Home", icon: Home, match: (p) => p === "/" },
  { href: "/learn", label: "Learn", icon: Compass, match: (p) => within(p, "/learn") || within(p, "/start-here") },
  { href: "/my-hub", label: "My Hub", icon: Bookmark, match: (p) => within(p, "/my-hub") },
];

const SECTION_ICONS: Record<string, Icon> = {
  "funded-accounts": Shield,
  courses: GraduationCap,
  "signal-groups": Radio,
  brokers: Landmark,
  crypto: Bitcoin,
  tools: Wrench,
  strategies: LineChart,
};

// Everything without its own tab. Sections come from sections.ts, so a new
// one shows up here by itself.
const EXPLORE_LINKS: NavLink[] = [
  ...sections
    .filter((s) => s.slug !== "learn")
    .map((s) => ({ href: `/${s.slug}`, label: s.title, icon: SECTION_ICONS[s.slug] ?? LayoutGrid })),
  { href: "/deals", label: "Deals", icon: Tag },
  { href: "/glossary", label: "Glossary", icon: BookOpen },
  { href: "/pro", label: "Pro", icon: Crown },
];

function tabClass(active: boolean) {
  return `flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[0.65rem] font-semibold transition-colors ${
    active ? "text-accent" : "text-muted hover:text-foreground"
  }`;
}

function TabInner({ icon: Icon, label, active }: { icon: Icon; label: string; active: boolean }) {
  return (
    <>
      <span className={`bottom-nav-icon flex h-7 w-11 items-center justify-center rounded-full ${active ? "bg-accent/15" : ""}`}>
        <Icon className="size-5" />
      </span>
      {label}
    </>
  );
}

export default function BottomNav() {
  const pathname = usePathname() ?? "/";
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const exploring = EXPLORE_LINKS.some((l) => within(pathname, l.href));

  // A native modal <dialog>: the browser keeps focus inside, closes it on
  // Escape and hands focus back to the Explore button afterwards. globals.css holds the
  // page still behind it.
  function openSheet() {
    sheetRef.current?.showModal();
    setOpen(true);
  }
  const closeSheet = () => sheetRef.current?.close();

  // Covers the phone's back button; tapping a link closes the sheet itself.
  useEffect(() => {
    sheetRef.current?.close();
  }, [pathname]);

  return (
    <>
      <nav aria-label="Quick navigation" className="bottom-nav fixed inset-x-0 bottom-0 z-40 md:hidden">
        <ul className="grid grid-cols-4">
          {TABS.map((tab) => {
            const active = tab.match(pathname);
            return (
              <li key={tab.href}>
                <Link href={tab.href} aria-current={active ? "page" : undefined} className={tabClass(active)}>
                  <TabInner icon={tab.icon} label={tab.label} active={active} />
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={openSheet}
              aria-haspopup="dialog"
              aria-expanded={open}
              className={tabClass(exploring || open)}
            >
              <TabInner icon={LayoutGrid} label="Explore" active={exploring || open} />
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={sheetRef}
        aria-labelledby="explore-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // Only the dimmed backdrop reports the dialog itself as the target.
          if (e.target === e.currentTarget) closeSheet();
        }}
        className="explore-sheet mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-b-0 border-border-strong bg-surface p-0 text-foreground backdrop:bg-background/70"
      >
        <div className="px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
          <div className="flex items-center justify-between">
            <h2 id="explore-title" className="section-title text-xl">
              Explore
            </h2>
            <button
              type="button"
              onClick={closeSheet}
              aria-label="Close menu"
              className="-mr-2 flex size-11 items-center justify-center rounded-lg text-muted hover:text-foreground"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              closeSheet();
              window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
            }}
            className="mt-2 flex min-h-12 w-full items-center gap-3 rounded-xl border border-border-strong bg-surface-2 px-3 text-left text-sm text-muted hover:text-foreground"
          >
            <Search className="size-5 shrink-0" aria-hidden="true" />
            Search the whole site
          </button>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {EXPLORE_LINKS.map(({ href, label, icon: Icon }) => {
              const active = within(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={closeSheet}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 text-sm font-semibold transition-colors ${
                      active ? "border-accent bg-accent/12 text-accent" : "border-border hover:border-accent hover:text-accent"
                    }`}
                  >
                    <Icon className="size-5 shrink-0 text-accent" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </>
  );
}
