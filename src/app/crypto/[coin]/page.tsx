import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CryptoCoinLive from "@/components/CryptoCoinLive";
import PageIntro from "@/components/PageIntro";
import { cryptoProfile, MAINSTREAM, MEMES } from "@/lib/crypto-coins";
import { COIN_FACT_DATE, COIN_FACTS } from "@/lib/crypto-facts";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...MAINSTREAM, ...MEMES].map((coin) => ({ coin: coin.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ coin: string }> }): Promise<Metadata> {
  const coin = cryptoProfile((await params).coin);
  if (!coin) return {};
  return { title: `${coin.name} (${coin.symbol}): what it is and price`, description: coin.hint };
}

export default async function CoinPage({ params }: { params: Promise<{ coin: string }> }) {
  const coin = cryptoProfile((await params).coin);
  if (!coin) notFound();
  const fact = COIN_FACTS[coin.id];

  return (
    <>
      <PageIntro title={coin.name} lede={coin.hint} back={{ href: coin.categories.length ? "/crypto/memes" : "/crypto", label: "Crypto" }} />
      <CryptoCoinLive id={coin.id} name={coin.name} symbol={coin.symbol} />
      <div className="mt-8 max-w-2xl space-y-4 text-sm leading-6 text-muted">
        {coin.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        <Fact label="Launch date">{fact?.launched ?? "Not on the source we checked"}</Fact>
        <Fact label="Recorded high">
          {fact ? `$${fact.athUsd} on ${fact.athDate}` : "Not on the source we checked"}
        </Fact>
        <Fact label={`Price on ${COIN_FACT_DATE}`}>
          {fact ? `$${fact.priceUsd}` : "Not on the source we checked"}
        </Fact>
        <Fact label="Below that high, on that date">
          {fact ? `${fact.fallPct}%` : "Not on the source we checked"}
        </Fact>
      </dl>
      <p className="meta mt-4 max-w-2xl">
        The high and the percent are from CoinGecko&apos;s public market data, read on {COIN_FACT_DATE}. They are a
        historical comparison, not a forecast. Circulating supply and a maximum supply were not stored, because this
        page only keeps the figures listed above. Our directory does not record which exchange lists this coin.{" "}
        <Link href="/brokers/crypto" className="underline underline-offset-2 hover:text-foreground">
          See the exchanges
        </Link>
        .
      </p>
      <p className="mt-6 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface px-4 py-3">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}
