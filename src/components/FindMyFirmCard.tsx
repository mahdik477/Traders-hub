import Link from "next/link";

const QUIZ = "/funded-accounts/find-my-firm";

// The quiz's first question, answered on the Prop Firms page. Each answer
// opens the quiz at question 2; "Not sure" is the quiz's "Any market".
const MARKETS: { label: string; href: string }[] = [
  { label: "Forex", href: `${QUIZ}?market=forex&step=2` },
  { label: "Futures", href: `${QUIZ}?market=futures&step=2` },
  { label: "Stocks", href: `${QUIZ}?market=stocks&step=2` },
  { label: "Not sure", href: `${QUIZ}?step=2` },
];

/** The way into the Find my firm quiz: one slim row, so the firms stay in view. */
export default function FindMyFirmCard() {
  return (
    <section
      aria-labelledby="find-my-firm-title"
      className="flex flex-col gap-2.5 rounded-xl border border-border-strong bg-surface px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-6 md:py-2"
    >
      <div>
        <h2 id="find-my-firm-title" className="font-semibold text-foreground">
          Find my firm in 5 questions
        </h2>
        <p id="find-my-firm-question" className="text-sm text-muted">
          First one: what do you want to trade?
        </p>
      </div>
      <ul aria-labelledby="find-my-firm-question" className="grid grid-cols-4 gap-2 md:flex">
        {MARKETS.map((market) => (
          <li key={market.label}>
            <Link href={market.href} className="btn btn-outline min-h-11 w-full whitespace-nowrap px-1 text-sm md:px-5">
              {market.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
