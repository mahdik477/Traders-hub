import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";

const QUIZ = "/funded-accounts/find-my-firm";

// The quiz's first question, answerable from the Prop Firms page. Each answer
// opens the quiz at question 2; "Not sure" is the quiz's "Any market".
const MARKETS: { label: string; href: string }[] = [
  { label: "Forex & CFDs", href: `${QUIZ}?market=forex&step=2` },
  { label: "Futures", href: `${QUIZ}?market=futures&step=2` },
  { label: "Stocks", href: `${QUIZ}?market=stocks&step=2` },
  { label: "Not sure", href: `${QUIZ}?step=2` },
];

/** The way into the Find my firm quiz at the top of the Prop Firms page. */
export default function FindMyFirmCard() {
  return (
    <section
      aria-labelledby="find-my-firm-title"
      className="grid gap-5 rounded-2xl border border-accent/60 bg-accent/10 p-5 sm:p-7 lg:grid-cols-2 lg:items-center lg:gap-12"
    >
      <div>
        <h2 id="find-my-firm-title" className="section-title text-2xl sm:text-3xl">
          Find my firm
        </h2>
        <p className="mt-2 text-muted">
          Not sure where to start? Answer five quick questions and see which listed firms fit your answers.
        </p>
        <Link href={QUIZ} className="btn btn-primary mt-4 min-h-12 w-full px-6 sm:w-auto">
          Start the quiz
          <ChevronRightIcon className="size-4" />
        </Link>
      </div>
      <div>
        <p id="find-my-firm-question" className="font-semibold text-foreground">
          Or start here: what do you want to trade?
        </p>
        <ul aria-labelledby="find-my-firm-question" className="mt-3 grid grid-cols-2 gap-2.5">
          {MARKETS.map((market) => (
            <li key={market.label}>
              <Link href={market.href} className="btn btn-outline min-h-12 w-full px-3">
                {market.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
