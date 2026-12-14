import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageIntro from "@/components/PageIntro";
import BrokerCompareTable from "@/components/BrokerCompareTable";
import { brokers } from "@/lib/brokers";

export const metadata: Metadata = {
  title: "Compare brokers",
  description: "Up to three brokers side by side, in the order you picked. Not a ranking.",
};

export default async function CompareBrokersPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const ids = ((await searchParams).ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^[a-z0-9-]+$/.test(id));
  const unique = [...new Set(ids)].slice(0, 3);
  const picked = unique.map((id) => brokers.find((broker) => broker.id === id)).filter((broker) => broker != null);
  if (unique.length > 0 && picked.length === 0) notFound();

  return (
    <>
      <PageIntro
        eyebrow="Brokers"
        title="Compare brokers"
        lede="Up to three listings, side by side. The order is the order in the link. It is not a ranking."
        back={{ href: "/brokers", label: "All brokers" }}
      />
      {picked.length < 2 ? (
        <p className="mt-8 max-w-2xl text-sm leading-6 text-muted">
          Tick Compare on two or three brokers in the directory, or open a link that already names them.{" "}
          <Link href="/brokers" className="underline underline-offset-2 hover:text-foreground">
            Back to brokers
          </Link>
          .
        </p>
      ) : (
        <BrokerCompareTable brokers={picked} />
      )}
      <p className="mt-8 text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
