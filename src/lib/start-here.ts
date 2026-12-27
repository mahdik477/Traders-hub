// The "New to trading? Start here" guided path: Learn → Strategies → Funded
// Accounts. One ordered list, read by the /start-here page and the homepage
// band, so the two never drift apart. Browser-safe.
//
// Steps that map onto something a visitor can mark as done (a Learn topic,
// a strategy quiz) carry a progress key; the rest are "go and look" steps.

import { LEARN_TOPICS } from "./learn-topics";
import type { ProgressKind } from "./progress-store";
import type { Tone } from "@/components/blocks/tones";

export type PathStep = {
  title: string;
  detail: string;
  href: string;
  /** When set, the step shows a tick once this is marked done. */
  progress?: { kind: ProgressKind; id: string };
};

export type PathStage = {
  id: "learn" | "practice" | "funded";
  tone: Tone;
  title: string;
  blurb: string;
  href: string;
  steps: PathStep[];
};

// Three free strategies with simulators and quizzes — the gentlest way in.
const FIRST_STRATEGIES = [
  { slug: "support-and-resistance", title: "Support and resistance", detail: "Chart and quiz" },
  { slug: "moving-average-crossover", title: "Moving average crossover", detail: "Chart and quiz" },
  { slug: "range-breakout", title: "Range breakout", detail: "Chart and quiz" },
];

export const START_HERE_PATH: PathStage[] = [
  {
    id: "learn",
    tone: "ivory",
    title: "Learn the basics",
    blurb: "Free. No account needed.",
    href: "/learn",
    steps: LEARN_TOPICS.map((t) => ({
      title: t.title,
      detail: `${t.readMinutes} min`,
      href: `/learn/${t.slug}`,
      progress: { kind: "learn" as const, id: t.slug },
    })),
  },
  {
    id: "practice",
    tone: "gold",
    title: "Practise on a chart",
    blurb: "Made-up prices, then a short quiz.",
    href: "/strategies",
    steps: FIRST_STRATEGIES.map((s) => ({
      title: s.title,
      detail: s.detail,
      href: `/strategies/${s.slug}`,
      progress: { kind: "quiz" as const, id: s.slug },
    })),
  },
  {
    id: "funded",
    tone: "umber",
    title: "Understand funded accounts",
    blurb: "Prop firms charge a fee for a test. Check the rules before you pay.",
    href: "/funded-accounts",
    steps: [
      {
        title: "Drawdown explained",
        detail: "Chart",
        href: "/funded-accounts/drawdown-explained",
      },
      {
        title: "Find my firm",
        detail: "5 questions",
        href: "/funded-accounts/find-my-firm",
      },
      {
        title: "Cost calculator",
        detail: "Adds up the fees",
        href: "/funded-accounts/cost-calculator",
      },
    ],
  },
];

export const START_HERE_TRACKED = START_HERE_PATH.flatMap((s) => s.steps.filter((st) => st.progress));
