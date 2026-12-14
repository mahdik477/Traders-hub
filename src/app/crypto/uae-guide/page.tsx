import type { Metadata } from "next";
import Link from "next/link";
import UaeGuide from "@/components/UaeGuide";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Buy your first crypto in the UAE",
  description: "Steps for opening an exchange account in the UAE. Not a recommendation to buy a coin.",
};

export default function UaeGuidePage() {
  return (
    <>
      <PageIntro
        eyebrow="Crypto"
        title="Buy your first crypto in the UAE"
        lede="Seven steps about licences, identity checks, and wallets. Tick a step when you have read it. Nothing here says which coin to buy."
        back={{ href: "/crypto", label: "Crypto" }}
      />
      <p className="mt-4 text-sm text-muted">
        <Link href="/crypto/find-exchange" className="underline underline-offset-2 hover:text-foreground">
          Find an exchange
        </Link>
      </p>
      <UaeGuide />
      <p className="mt-8 max-w-2xl text-sm leading-6 text-muted">This page is not financial advice.</p>
    </>
  );
}
