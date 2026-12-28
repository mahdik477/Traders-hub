import Link from "next/link";

const CHECKS = [
  { title: "Who holds the supply", body: "Look at the largest wallets. If a few of them hold most of the coins, they can sell into everyone else. The share is a fact on a block explorer, not a rating." },
  { title: "Locked liquidity", body: "A pool can be drained if the people who created it can remove the funds. A lock, if the explorer shows one, is a date. After that date the funds can move." },
  { title: "Mint and freeze on Solana", body: "If the mint authority is still on, more coins can be created. If the freeze authority is still on, an account can be frozen. Revoked means that switch is off." },
  { title: "How old the contract is", body: "A contract created minutes ago has almost no history. Age is not safety. It is only how long the address has existed." },
  { title: "Honeypot checks", body: "A honeypot is a token you can buy and then cannot sell. A checker can be wrong. Try a tiny amount only if you already understand you can lose it." },
  { title: "A DEX and an exchange", body: "A centralised exchange holds the account for you. A DEX is a pool you trade against from your own wallet. The pool can be thin, and a thin pool moves the price a lot." },
  { title: "What a launchpad is", body: "A launchpad is a site that creates a new token in a few clicks. Most of those tokens never get a second day of trading." },
  { title: "Common scams", body: "A rug pull removes the money under the price. A fake airdrop asks you to sign a transaction. A wallet drainer is that signature. An impersonation admin messages you first and asks for a seed phrase. Do not send it." },
];

export default function MemeSafetyToolkit() {
  return (
    <section aria-labelledby="meme-toolkit-heading" className="mt-12">
      <h2 id="meme-toolkit-heading" className="scroll-mt-24 section-title text-2xl sm:text-3xl">Before you touch a new token</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Checks, not a score. None of them say a token is safe.{" "}
        <Link href="/crypto/communities" className="underline underline-offset-2 hover:text-foreground">
          Meme coin communities
        </Link>{" "}
        are chats, and they are not a check either.
      </p>
      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CHECKS.map((item) => (
          <li key={item.title} className="rounded-2xl border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
