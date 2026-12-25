"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

// Guided tour of the homepage. Starts by itself about a second after load,
// but only for a browser that has never finished or skipped it. It can also
// be started from the "Take a 1-minute tour" chip, the footer link, or ?tour=1.
// Built by hand (no library): it is one small file, it only runs in the
// browser, and there is nothing extra to download or keep updated.
//
// The automatic welcome is a small card in the corner: it doesn't dim the page,
// take the keyboard or block anything. The page is only dimmed once someone
// chooses to take the tour.
//
//   • To reword or reorder the tour, edit STEPS below. Nothing else needs to change.
//   • A step with no `targets` is a centred card. Otherwise the first selector
//     that matches something on the page is highlighted; if none match, the
//     step is skipped silently.
//   • Test helpers: open /?tour=1 to force it to start. To reset it for this
//     browser, run  localStorage.removeItem("hub_tour_v1")  in the console
//     (and sessionStorage.removeItem("hub_tour_v1") for private windows).

type Step = {
  title: string;
  text: string;
  /** CSS selectors, tried in order. Leave out for a centred card. */
  targets?: string[];
};

const STEPS: Step[] = [
  {
    title: "Quick tour?",
    text: "First time here? A one-minute tour shows you where everything is.",
  },
  {
    title: "Main navigation",
    text: "Every section lives here: Learn, Prop firms, Courses, Signal groups, Brokers, Crypto, Tools and Strategies. On a phone, scroll the row sideways or tap Explore at the bottom.",
    targets: ['[data-tour="nav"]'],
  },
  {
    title: "Not sure where to start?",
    text: "Follow the guided path: the basics first, then practice on the strategy simulators.",
    targets: ['[data-tour="start-here"]', '[data-tour="nav-learn"]'],
  },
  {
    title: "That's the tour",
    text: "You can run it again any time from the bottom of the page.",
  },
];

const STORAGE_KEY = "hub_tour_v1";
export const START_TOUR_EVENT = "tradox:start-tour";
const AUTO_START_DELAY = 1000;
const SPOT_PAD = 6;
const GAP = 12;
const EDGE = 12;

// Remembered per browser. If localStorage is blocked (private windows, strict
// settings) fall back to sessionStorage so the tour doesn't nag on every page
// load, and never throw.
function hasSeenTour(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  }
}

function markTourSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* nothing available: it may show again next visit, which is fine */
    }
  }
}

function findTarget(step: Step): HTMLElement | null {
  for (const selector of step.targets ?? []) {
    const el = document.querySelector<HTMLElement>(selector);
    if (el && el.getClientRects().length > 0) return el;
  }
  return null;
}

// Keeps only the steps that make sense on this page right now.
function availableSteps(): Step[] {
  return STEPS.filter((step) => !step.targets || findTarget(step) !== null);
}

type Layout = {
  spot: { top: number; left: number; width: number; height: number } | null;
  card: { top: number; left: number } | null;
};

export default function SiteTour() {
  const pathname = usePathname();
  const [steps, setSteps] = useState<Step[]>([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [layout, setLayout] = useState<Layout>({ spot: null, card: null });
  const cardRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const forced = useRef(false);

  const step = open ? steps[index] : undefined;
  const last = index === steps.length - 1;
  const quiet = auto && index === 0;

  const start = useCallback(() => {
    const list = availableSteps();
    if (list.length === 0) return;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSteps(list);
    setIndex(0);
    setAuto(false);
    setLayout({ spot: null, card: null });
    setOpen(true);
  }, []);

  const finish = useCallback(() => {
    markTourSeen();
    setOpen(false);
    const el = returnFocus.current;
    if (el && document.contains(el)) el.focus({ preventScroll: true });
  }, []);

  const next = useCallback(() => {
    setAuto(false);
    if (index >= steps.length - 1) finish();
    else setIndex(index + 1);
  }, [index, steps.length, finish]);

  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  // Auto-start on the homepage (or when forced with ?tour=1).
  useEffect(() => {
    if (pathname !== "/") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "1") {
      forced.current = true;
      params.delete("tour");
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    // First-time visitors get the tour by itself; after they finish
    // or skip it, it only runs when asked (the chip, the footer link, ?tour=1).
    if (!forced.current && hasSeenTour()) return;
    const timer = window.setTimeout(
      () => {
        const asked = forced.current;
        forced.current = false;
        start();
        setAuto(!asked);
      },
      forced.current ? 400 : AUTO_START_DELAY,
    );
    return () => window.clearTimeout(timer);
  }, [pathname, start]);

  // The footer link asks for a restart through this event.
  useEffect(() => {
    window.addEventListener(START_TOUR_EVENT, start);
    return () => window.removeEventListener(START_TOUR_EVENT, start);
  }, [start]);

  // The tour belongs to the homepage; close quietly if the person leaves it.
  useEffect(() => {
    if (!open || pathname === "/") return;
    const timer = window.setTimeout(() => {
      markTourSeen();
      setOpen(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open, pathname]);

  // Bring the target into view, then keep the highlight and card glued to it
  // (one cheap measurement per frame, so scrolling, resizing and layout
  // changes all just work).
  useEffect(() => {
    if (!step) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = findTarget(step);

    if (target) {
      const inHeader = target.closest(".site-header") !== null;
      const tall = target.getBoundingClientRect().height > window.innerHeight * 0.7;
      target.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        // The header is sticky, so it never needs the page to move; its
        // links may sit inside a sideways scroller though.
        block: inHeader ? "nearest" : tall ? "start" : "center",
        inline: "center",
      });
    }

    let frame = 0;
    const measure = () => {
      const el = findTarget(step);
      const card = cardRef.current;
      let spot: Layout["spot"] = null;
      let cardPos: Layout["card"] = null;
      if (el) {
        const r = el.getBoundingClientRect();
        spot = {
          top: Math.round(r.top - SPOT_PAD),
          left: Math.round(r.left - SPOT_PAD),
          width: Math.round(r.width + SPOT_PAD * 2),
          height: Math.round(r.height + SPOT_PAD * 2),
        };
        if (card) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const cw = card.offsetWidth;
          const ch = card.offsetHeight;
          const below = vh - (spot.top + spot.height);
          const above = spot.top;
          let top: number;
          if (below >= ch + GAP + EDGE) top = spot.top + spot.height + GAP;
          else if (above >= ch + GAP + EDGE) top = spot.top - GAP - ch;
          else top = vh - ch - EDGE;
          const centre = spot.left + spot.width / 2;
          const left = Math.min(Math.max(centre - cw / 2, EDGE), Math.max(EDGE, vw - cw - EDGE));
          cardPos = { top: Math.round(top), left: Math.round(left) };
        }
      }
      setLayout((prev) =>
        prev.spot?.top === spot?.top &&
        prev.spot?.left === spot?.left &&
        prev.spot?.width === spot?.width &&
        prev.spot?.height === spot?.height &&
        prev.card?.top === cardPos?.top &&
        prev.card?.left === cardPos?.left &&
        (prev.spot === null) === (spot === null) &&
        (prev.card === null) === (cardPos === null)
          ? prev
          : { spot, card: cardPos },
      );
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  // Move focus into the card whenever the step changes.
  useEffect(() => {
    if (step && !quiet) cardRef.current?.focus({ preventScroll: true });
  }, [step, quiet]);

  // Keyboard: arrows move, Enter advances, Escape skips, Tab stays inside the card.
  useEffect(() => {
    if (!open || quiet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        back();
      } else if (event.key === "Enter") {
        // A focused button already handles Enter itself.
        if (!(event.target instanceof HTMLElement && event.target.closest("button"))) {
          event.preventDefault();
          next();
        }
      } else if (event.key === "Tab") {
        const card = cardRef.current;
        if (!card) return;
        const focusable = Array.from(card.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === card)) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && active === lastEl) {
          event.preventDefault();
          first.focus();
        } else if (!card.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, quiet, next, back, finish]);

  if (!open || !step) return null;

  const { spot, card } = layout;
  const targeted = step.targets !== undefined && spot !== null;
  const first = index === 0;
  const welcome = first && !step.targets;

  if (quiet) {
    return (
      <div
        role="region"
        aria-label="Site tour"
        className="tour-quiet flex items-center gap-2 rounded-lg border border-border-strong bg-surface p-2 pl-4 text-foreground"
      >
        <p className="mr-auto text-sm font-medium">{step.title}</p>
        <button type="button" onClick={finish} className="btn whitespace-nowrap px-3 text-muted hover:text-foreground">
          No thanks
        </button>
        <button type="button" onClick={next} className="btn btn-primary whitespace-nowrap px-3">
          Start tour
        </button>
      </div>
    );
  }

  return (
    <div className="tour-root" data-tour-open="">
      {/* Swallows clicks so tapping the dimmed page does nothing. */}
      <div className="tour-blocker" aria-hidden="true" />
      {targeted ? (
        <div
          className="tour-spot"
          aria-hidden="true"
          style={{ top: spot.top, left: spot.left, width: spot.width, height: spot.height }}
        />
      ) : (
        <div className="tour-dim" aria-hidden="true" />
      )}
      <div
        className={targeted ? "tour-place" : "tour-centre"}
        style={targeted ? { top: card?.top ?? 0, left: card?.left ?? 0, visibility: card ? "visible" : "hidden" } : undefined}
      >
        <div
          ref={cardRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-title"
          aria-describedby="tour-text"
          tabIndex={-1}
          className="tour-card rounded-2xl border border-border-strong bg-surface p-5 text-foreground shadow-2xl outline-none"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="eyebrow">
              Step {index + 1} of {steps.length}
            </p>
            <button
              type="button"
              onClick={finish}
              aria-label="Close tour"
              className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:text-foreground"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <h2 id="tour-title" className="section-title mt-1 text-xl">
            {step.title}
          </h2>
          <p id="tour-text" className="mt-2 text-sm text-muted">
            {step.text}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {welcome ? (
              <button type="button" onClick={finish} className="btn btn-outline">
                No thanks
              </button>
            ) : (
              <>
                {!first && (
                  <button type="button" onClick={back} className="btn btn-outline">
                    Back
                  </button>
                )}
                {!last && (
                  <button type="button" onClick={finish} className="btn px-3 text-muted hover:text-foreground">
                    Skip tour
                  </button>
                )}
              </>
            )}
            <button type="button" onClick={next} className="btn btn-primary ml-auto">
              {welcome ? "Start tour" : last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
