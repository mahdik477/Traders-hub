import type { Metadata } from "next";
import Link from "next/link";
import StartHerePath from "@/components/StartHerePath";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "New to trading? Start here",
  description:
    "A guided path for beginners: learn the basics, practise three free strategies on live simulators, then understand funded-account rules before paying a fee.",
};

export default function StartHerePage() {
  return (
    <>
      <PageIntro eyebrow="Guided path" title={<>New to trading? Start here.</>} lede={<>A simple order to learn things in: the basics first, then practice, then funded accounts.</>} />
      <StartHerePath />
      <p className="meta mt-10 max-w-2xl">
        Finished? Browse the full{" "}
        <Link href="/strategies" className="text-accent underline">
          strategy library
        </Link>{" "}
        or compare{" "}
        <Link href="/funded-accounts/compare" className="text-accent underline">
          prop firm plans
        </Link>
        . Markets involve real risk of loss; see the{" "}
        <Link href="/disclaimer" className="text-accent underline">
          disclaimer
        </Link>
        .
      </p>
    </>
  );
}
