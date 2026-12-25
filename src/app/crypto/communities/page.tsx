import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import CryptoTabs from "@/components/CryptoTabs";
import MemeCommunityDirectory from "@/components/MemeCommunityDirectory";
import MemeCommunitySafety from "@/components/MemeCommunitySafety";
import PageIntro from "@/components/PageIntro";
import { memeCommunities } from "@/lib/memecoin-communities";
import { getSection } from "@/lib/sections";

const section = getSection("crypto");

export const metadata: Metadata = {
  title: `${section.title} — communities`,
  description:
    "A directory of public Telegram channels and Reddit communities about meme coins and a few chains. Not a recommendation, and not a check of what they post.",
};

const faqs = [
  {
    q: "Do you rank these communities?",
    a: "No. This is a directory. Order is the name, unless you sort by the member count we saw or by the date of the newest public post. A larger community is not a better one.",
  },
  {
    q: "What does Join open?",
    a: "The one public link stored for that community. It opens in a new tab. We do not add a tracking code to it.",
  },
  {
    q: "What is a red flag?",
    a: "A short note from something on the community's own page, such as paid posts or a community created very recently. Tap the chip to read it. It is not a score.",
  },
  {
    q: "Why might a community be missing?",
    a: "We could not open a public page, there was no public post in the 30 days before we checked, the group was invite-only, or it asked people to message an admin or promised a fixed return.",
  },
];

export default function MemeCommunitiesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Markets"
        title={section.title}
        size="lg"
        lede="Public Telegram channels and Reddit communities about meme coins, and a few chain communities. A directory only. We list them. We do not check what they post."
      />
      <CryptoTabs active="communities" />
      <MemeCommunityDirectory communities={memeCommunities} />

      <section
        aria-labelledby="community-faq-heading"
        className="mt-16 grid grid-cols-1 gap-6 border-t border-border pt-10 lg:grid-cols-12 lg:gap-8"
      >
        <div className="lg:col-span-4">
          <h2 id="community-faq-heading" className="text-base font-semibold tracking-tight text-foreground">
            How to read this page
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            A directory of public chats. Not a ranking, and not a check of any coin.
          </p>
        </div>
        <div className="divide-y divide-border lg:col-span-8">
          {faqs.map((item) => (
            <details key={item.q} className="group py-3">
              <summary className="cursor-pointer list-none font-medium text-foreground [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180"
                  />
                </span>
              </summary>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <MemeCommunitySafety className="mt-10" />
    </>
  );
}
