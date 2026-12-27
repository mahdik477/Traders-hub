import type { Metadata } from "next";
import MyHub from "@/components/MyHub";
import { hiddenFirms, propFirms } from "@/lib/propfirms";
import { strategies } from "@/lib/strategies";
import { SITE_NAME } from "@/lib/sections";
import PageIntro from "@/components/PageIntro";
import { ProTitleTag } from "@/components/pro/ProTag";

export const metadata: Metadata = {
  title: "My Hub",
  description: `Your learning progress, what you use, saved listings and comparisons on ${SITE_NAME}.`,
  robots: { index: false },
};

// Strategies with an interactive quiz — only those count towards "quizzes
// done". Mirrors INTERACTIVE_SLUGS in the strategy route by checking which
// strategies have a literal page folder would need the filesystem, so we
// use the same rule the directory badge uses: every strategy has a quiz
// slot today (all 58 have interactive pages).
export default function MyHubPage() {
  const firmNames = Object.fromEntries(propFirms.map((f) => [f.id, f.name]));
  // Firms taken off the site: shown by name, without a link, if someone saved them.
  const unlistedFirms = Object.fromEntries(hiddenFirms.map((f) => [f.id, f.name]));
  return (
    <>
      <PageIntro
        eyebrow="Your account"
        title={<>My Hub <ProTitleTag /></>}
        lede={<>Your progress, what you use and what you&apos;ve saved, all in one place. Free account optional.</>}
      />
      <MyHub quizCount={strategies.length} firmNames={firmNames} unlistedFirms={unlistedFirms} />
    </>
  );
}
