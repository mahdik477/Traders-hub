import type { ReactNode } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import MemeCommunityBackLink from "@/components/MemeCommunityBackLink";
import MemeCommunitySafety from "@/components/MemeCommunitySafety";
import MemeRedFlags from "@/components/MemeRedFlags";
import SaveButton from "@/components/SaveButton";
import TrackView from "@/components/TrackView";
import {
  formatCommunityDate,
  MEME_CHAIN_LABELS,
  MEME_KIND_LABELS,
  MEME_PLATFORM_LABELS,
  type MemeCommunityView,
} from "@/lib/memecoin-community-types";

export default function MemeCommunityDetail({
  community,
  related,
}: {
  community: MemeCommunityView;
  related: MemeCommunityView[];
}) {
  const checked = formatCommunityDate(community.checkedOn);
  const membersAsOf = formatCommunityDate(community.memberCountAsOf);
  const lastPost = formatCommunityDate(community.lastPublicPost);

  return (
    <>
      <MemeCommunityBackLink />
      <header className="mt-4 rounded-lg border border-border bg-surface p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="break-words text-[1.75rem] font-semibold leading-tight tracking-tight text-foreground sm:text-[2rem] sm:leading-10">
              {community.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {MEME_PLATFORM_LABELS[community.platform]} · {MEME_KIND_LABELS[community.kind]}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              This is the name on the community&apos;s own page. It is not a result we checked.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <JoinLink community={community} />
            <SaveButton kind="community" id={community.slug} name={community.name} variant="label" />
          </div>
        </div>
      </header>
      <TrackView kind="community" id={community.slug} />

      <section aria-labelledby="community-about-heading" className="mt-6 max-w-3xl">
        <h2 id="community-about-heading" className="text-base font-semibold tracking-tight text-foreground">
          About
        </h2>
        <p className="mt-2 break-words text-sm leading-6 text-muted sm:text-[0.9375rem]">{community.description}</p>
      </section>

      <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        <Fact label="Platform">{MEME_PLATFORM_LABELS[community.platform]}</Fact>
        <Fact label="Kind">{MEME_KIND_LABELS[community.kind]}</Fact>
        <Fact label="Chains">
          {community.chains.length > 0 ? (
            community.chains.map((chain) => MEME_CHAIN_LABELS[chain]).join(", ")
          ) : (
            <NotStated />
          )}
        </Fact>
        <Fact label="Coins">{community.coins.length > 0 ? community.coins.join(", ") : <NotStated />}</Fact>
        <Fact label="People">
          {community.memberCount ? (
            <>
              <span className="font-medium tabular-nums">{community.memberCount}</span>
              <span className="mt-0.5 block text-xs font-normal leading-5 text-muted">
                {membersAsOf ? `Count as shown on ${membersAsOf}. ` : ""}
                Not a ranking.
              </span>
            </>
          ) : (
            <NotStated />
          )}
        </Fact>
        <Fact label="Price">{community.priceLabel || <NotStated />}</Fact>
        <Fact label="Language">{community.language || <NotStated />}</Fact>
        <Fact label="Posting rate">{community.postsPerDay || <NotStated />}</Fact>
        <Fact label="Latest public post">
          {lastPost && community.lastPublicPost ? (
            <time dateTime={community.lastPublicPost}>{lastPost}</time>
          ) : (
            <NotStated />
          )}
        </Fact>
        <Fact label="Red flags">
          {community.redFlags.length > 0 ? (
            <span className="text-muted">See the notes under this table.</span>
          ) : (
            "None recorded on the day we checked."
          )}
        </Fact>
      </dl>

      {community.redFlags.length > 0 ? (
        <section aria-labelledby="community-flags-heading" className="mt-6 max-w-3xl">
          <h2 id="community-flags-heading" className="text-base font-semibold tracking-tight text-foreground">
            Red flags
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Each note is something we read on the community&apos;s own page. Tap a chip for the short explanation. A
            flag is not a score.
          </p>
          <div className="mt-3">
            <MemeRedFlags flags={community.redFlags} />
          </div>
        </section>
      ) : null}

      <p className="meta mt-4 max-w-3xl">
        A chain, coin, language or posting rate is shown only when the community&apos;s own page stated it. Member
        counts are the text we saw that day.
        {checked && community.checkedOn ? (
          <>
            {" "}
            Listing checked <time dateTime={community.checkedOn}>{checked}</time>.
          </>
        ) : null}
      </p>

      {related.length > 0 ? (
        <section aria-labelledby="related-communities-heading" className="mt-8 max-w-3xl">
          <h2 id="related-communities-heading" className="text-base font-semibold tracking-tight text-foreground">
            Related communities
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Other listings that share a coin, a chain or a kind. This is not a recommendation.
          </p>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/crypto/communities/${item.slug}`}
                  className="flex min-h-11 items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-surface"
                >
                  <span className="font-medium text-foreground">{item.name}</span>
                  <span className="shrink-0 text-muted">
                    {MEME_PLATFORM_LABELS[item.platform]} · {MEME_KIND_LABELS[item.kind]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <MemeCommunitySafety className="mt-8" />
      <p className="meta mt-4 max-w-3xl">This page is not financial advice.</p>
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-surface px-4 py-3">
      <dt className="text-[11px] font-medium leading-4 text-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm leading-6 text-foreground">{children}</dd>
    </div>
  );
}

function NotStated() {
  return (
    <span className="text-subtle">
      <span aria-hidden="true">—</span>
      <span className="sr-only">Not stated</span>
    </span>
  );
}

function JoinLink({ community }: { community: MemeCommunityView }) {
  if (!community.url) return <p className="text-sm text-muted">No public link is listed.</p>;
  return (
    <a
      href={community.url}
      target="_blank"
      rel="nofollow noopener noreferrer"
      aria-label={`Join ${community.name} (opens in a new tab)`}
      className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gold-fill px-4 text-sm font-semibold text-gold-ink hover:bg-[var(--color-gold-fill-hover)] sm:w-auto"
    >
      Join
      <ExternalLink className="size-3.5" aria-hidden="true" />
    </a>
  );
}
