import type { Metadata } from "next";
import Link from "next/link";
import StartHerePath from "@/components/StartHerePath";
import SectionTop from "@/components/blocks/SectionTop";
import { START_HERE_PATH } from "@/lib/start-here";

export const metadata: Metadata = {
  title: "New to trading? Start here",
  description:
    "A guided path for beginners: learn the basics, practise three free strategies on live simulators, then understand funded-account rules before paying a fee.",
};

export default function StartHerePage() {
  const [lessons, strategies, tools] = START_HERE_PATH.map((stage) => stage.steps.length);
  return (
    <>
      <SectionTop title="Start here" facts={[`${lessons} lessons`, `${strategies} practice charts`, `${tools} prop firm tools`]} />
      <StartHerePath />
      <p className="meta mt-6 max-w-2xl">
        Markets involve real risk of loss. See the{" "}
        <Link href="/disclaimer" className="text-accent underline">
          disclaimer
        </Link>
        .
      </p>
    </>
  );
}
