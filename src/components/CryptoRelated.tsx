import Link from "next/link";
import { courses } from "@/lib/courses";
import { signalGroups } from "@/lib/signal-groups";

export default function CryptoRelated() {
  const groups = signalGroups.filter((group) => group.markets.includes("crypto")).slice(0, 4);
  const cryptoCourses = courses.filter((course) => course.markets.includes("crypto")).slice(0, 4);

  return (
    <section aria-labelledby="crypto-related-heading" className="mt-12">
      <h2 id="crypto-related-heading" className="text-base font-semibold text-foreground">Elsewhere on the site</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6">
        <li>
          <Link href="/signal-groups?market=crypto" className="text-foreground underline underline-offset-2 hover:text-accent">Signal groups tagged crypto</Link>
          {groups.length > 0 ? <span className="text-muted"> — {groups.map((group) => group.name).join(", ")}</span> : null}
        </li>
        <li>
          <Link href="/courses" className="text-foreground underline underline-offset-2 hover:text-accent">Courses</Link>
          <span className="text-muted">
            {cryptoCourses.length > 0
              ? ` — tagged crypto: ${cryptoCourses.map((course) => course.name).join(", ")}`
              : " — none of the course files are tagged crypto."}
          </span>
        </li>
        <li>
          <Link href="/funded-accounts" className="text-foreground underline underline-offset-2 hover:text-accent">Funded accounts</Link>
          <span className="text-muted"> — no prop firm in the directory is tagged as a crypto-only firm.</span>
        </li>
        <li>
          <Link href="/learn/markets-and-instruments" className="text-foreground underline underline-offset-2 hover:text-accent">Learn: markets and instruments</Link>
          <span className="text-muted"> — includes crypto in the list of markets.</span>
        </li>
        <li>
          <Link href="/glossary" className="text-foreground underline underline-offset-2 hover:text-accent">Glossary</Link>
        </li>
        <li>
          <Link href="/crypto/communities" className="text-foreground underline underline-offset-2 hover:text-accent">Meme coin communities</Link>
        </li>
      </ul>
    </section>
  );
}
