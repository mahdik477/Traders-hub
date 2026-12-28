import type { ReactNode } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import StrategyBackLink from "@/components/StrategyBackLink";
import StrategyWalkthrough from "@/components/StrategyWalkthrough";
import GlossaryText from "@/components/GlossaryText";
import SaveButton from "@/components/SaveButton";
import TrackView from "@/components/TrackView";
import MarkDoneButton from "@/components/MarkDoneButton";
import { PlayIcon } from "@/components/icons";
import StrategyDrawing from "@/components/blocks/StrategyDrawing";
import blocks from "@/components/blocks/blocks.module.css";
import {
  STRATEGY_CATEGORY_LABELS,
  STRATEGY_DIFFICULTY_LABELS,
  STRATEGY_EXECUTION_LABELS,
  STRATEGY_MARKET_LABELS,
  STRATEGY_TIMEFRAME_LABELS,
  youtubeThumbnail,
} from "@/lib/strategy-types";
import { getStrategy } from "@/lib/strategies";

// The shared page shell for every "interactive" strategy — the free-tier
// strategies that get a live simulator and a spot-the-signal quiz instead
// of the plain template (see src/app/strategies/[slug]/page.tsx for the one
// everyone else uses). One shell, not ten near-identical files, so a layout
// fix (like moving the quiz section) only ever needs to happen once.
//
// Each strategy's own page.tsx is a thin wrapper: it supplies the slug and
// its two strategy-specific widgets (simulator + quiz), and this shell
// renders everything else — hero, core concept, rules, walkthrough, market
// conditions, practical info, videos, tags, disclaimer — straight from the
// strategy's data, same as the plain template.
//
// Reading order (deliberate, not incidental): title -> what it actually is
// (core concept) -> the full explanation (rules, walkthrough, how it plays
// by market, when it works/fails, how to test it) -> see it live -> prove
// you got it (quiz). You should know what you're about to watch before you
// watch it, not the other way around.

// Every section heading looks the same: plain white display type. Green, amber and red are never used here
// — on this site they only ever carry meaning (entry/stop, works/fails).
function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2 id={id} className="section-title flex scroll-mt-24 items-center gap-3 text-foreground">
      {children}
    </h2>
  );
}

function QuickNav({ items }: { items: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Jump to section" className="mt-6 flex flex-wrap gap-2">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border-strong bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export default function InteractiveStrategyPage({
  slug,
  simulator,
  simulatorTitle = "See it happen, live",
  quiz,
  quizTitle = "Test yourself",
}: {
  slug: string;
  simulator: ReactNode;
  simulatorTitle?: string;
  quiz: ReactNode;
  quizTitle?: string;
}) {
  const s = getStrategy(slug);
  if (!s) notFound();

  return (
    <>
      <StrategyBackLink />
      <TrackView kind="strategy" id={s.slug} />

      <header className={`${blocks.sheet} ${blocks.hero}`}>
        <div className="min-w-0">
          <h1 className={blocks.heroTitle}>{s.name}</h1>
          <p className={blocks.heroFacts}>
            {STRATEGY_CATEGORY_LABELS[s.category]}
            <br />
            {STRATEGY_DIFFICULTY_LABELS[s.difficulty]}
            <br />
            {STRATEGY_EXECUTION_LABELS[s.executionType]}
            {s.controversyFlag && (
              <>
                <br />
                Debated: not everyone agrees this method works
              </>
            )}
          </p>
        </div>
        <StrategyDrawing slug={s.slug} />
      </header>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="meta">The drawing shows the idea, not a real trade.</p>
        <SaveButton kind="strategy" id={s.slug} name={s.name} variant="label" />
      </div>

      <QuickNav
        items={[
          { href: "#concept-heading", label: "What it is" },
          { href: "#rules-heading", label: "Rules" },
          ...(s.stepByStep.length > 0 ? [{ href: "#walkthrough-heading", label: "Step by step" }] : []),
          { href: "#conditions-heading", label: "Market conditions" },
          { href: "#simulator-heading", label: "Try it live" },
          { href: "#quiz-heading", label: "Test yourself" },
          ...(s.videos.length > 0 ? [{ href: "#videos-heading", label: "Videos" }] : []),
        ]}
      />

      {/* What it actually is — the plain-English definition, right after
          the title, before anything else. Written for someone who has never
          traded: everyday words, and any technical term that is unavoidable
          is one the glossary explains on hover (GlossaryText). You should
          know what you're looking at before you read the rules, try the
          simulator, or do anything else on this page. */}
      <section aria-labelledby="concept-heading" className="mt-10 max-w-3xl">
        <h2 id="concept-heading" className="section-title scroll-mt-24 text-foreground">
          What it is
        </h2>
        <div className="mt-3 border-l-4 border-accent pl-5 text-base leading-relaxed text-foreground sm:text-lg">
          <GlossaryText text={s.plainDefinition} />
        </div>
        {s.toolsAndDefaults && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            <strong className="font-semibold text-foreground">Tools &amp; defaults: </strong>
            <GlossaryText text={s.toolsAndDefaults} />
          </p>
        )}
      </section>

      {s.image && (
        <figure className="mt-8 overflow-hidden rounded-xl border border-border bg-surface">
          <Image src={s.image.src} alt={s.image.caption} width={1200} height={675} className="w-full" priority />
          <figcaption className="meta border-t border-border bg-surface-2 px-4 py-3">
            <span className="font-medium text-foreground">{s.image.caption}</span>
            {s.image.kind === "synthetic" && " — an illustrative chart from synthetic data, not a real trade."}
          </figcaption>
        </figure>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* The full explanation: rules as traditionally taught, the detailed */}
      {/* step-by-step walkthrough (where one exists), how it plays out by  */}
      {/* market, when it works and fails, and how to actually test it      */}
      {/* yourself — everything you need before trying it live.             */}
      {/* ---------------------------------------------------------------- */}

      <section aria-labelledby="rules-heading" className="mt-10">
        <SectionHeading id="rules-heading">
          Rules as traditionally taught
        </SectionHeading>
        {s.rules.kind === "structured" ? (
          <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
                <dt className="text-lg font-bold text-foreground">Entry</dt>
              <dd className="mt-3 text-base leading-relaxed text-foreground/90">
                <GlossaryText text={s.rules.entry} />
              </dd>
            </div>
            <div className="kit-panel p-4">
                <dt className="text-lg font-bold text-foreground">Exit</dt>
              <dd className="mt-3 text-base leading-relaxed text-foreground/90">
                <GlossaryText text={s.rules.exit} />
              </dd>
            </div>
            <div className="rounded-xl border border-danger/30 bg-danger/5 p-4">
                <dt className="text-lg font-bold text-foreground">Stop</dt>
              <dd className="mt-3 text-base leading-relaxed text-foreground/90">
                <GlossaryText text={s.rules.stop} />
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            <GlossaryText text={s.rules.text} />
          </p>
        )}
        {s.typicalTimeframes.length > 0 && (
          <p className="meta mt-4">
            Typical timeframes: {s.typicalTimeframes.map((t) => STRATEGY_TIMEFRAME_LABELS[t]).join(", ")}
          </p>
        )}
        {s.stepByStep.length > 0 && (
          <a
            href="#walkthrough-heading"
            className="mt-4 inline-flex items-center gap-1.5 min-h-11 text-sm font-medium text-accent hover:underline"
          >
            That&apos;s the quick version — see the full step-by-step walkthrough below
          </a>
        )}
      </section>

      {s.stepByStep.length > 0 && (
        <section aria-labelledby="walkthrough-heading" className="mt-10">
          <SectionHeading id="walkthrough-heading">
            Step by step: how to actually trade this
          </SectionHeading>
          <p className="meta mt-2 max-w-2xl">
            The full process, broken into {s.stepByStep.length} steps — click one to open it, and check
            it off once you&apos;ve got it down.
          </p>
          <div className="mt-4">
            <StrategyWalkthrough slug={s.slug} steps={s.stepByStep} />
          </div>
        </section>
      )}

      {Object.keys(s.assetClassNotes).length > 0 && (
        <section aria-labelledby="markets-heading" className="mt-10">
          <SectionHeading id="markets-heading">
            How it plays out by market
          </SectionHeading>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Object.entries(s.assetClassNotes).map(([market, note]) => (
              <li
                key={market}
                className="kit-panel p-4"
              >
                <h3 className="text-lg font-bold text-foreground">
                  {STRATEGY_MARKET_LABELS[market as keyof typeof STRATEGY_MARKET_LABELS] ?? market}
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-foreground/90">
                  <GlossaryText text={note} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="conditions-heading" className="mt-10">
        <SectionHeading id="conditions-heading">
          Market conditions
        </SectionHeading>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-success/30 bg-success/8 p-4">
            <dt className="flex items-center gap-2 text-lg font-bold text-success">
              Works best
            </dt>
            <dd className="mt-2.5 text-base leading-relaxed text-foreground/90">
              <GlossaryText text={s.marketConditions.worksBest} />
            </dd>
          </div>
          <div className="rounded-xl border border-warning/30 bg-warning/8 p-4">
            <dt className="flex items-center gap-2 text-lg font-bold text-warning">
              Struggles
            </dt>
            <dd className="mt-2.5 text-base leading-relaxed text-foreground/90">
              <GlossaryText text={s.marketConditions.struggles} />
            </dd>
          </div>
          <div className="rounded-xl border border-danger/30 bg-danger/8 p-4">
            <dt className="flex items-center gap-2 text-lg font-bold text-danger">
              Common failure mode
            </dt>
            <dd className="mt-2.5 text-base leading-relaxed text-foreground/90">
              <GlossaryText text={s.marketConditions.failureModes} />
            </dd>
          </div>
        </dl>
        {s.commonPitfalls.length > 0 && (
          <div className="mt-5 rounded-xl border border-warning/30 bg-warning/5 p-4">
            <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
              Common pitfalls
            </h3>
            <ul className="mt-3 space-y-2 text-base leading-relaxed text-foreground/90">
              {s.commonPitfalls.map((p) => (
                <li key={p} className="flex gap-2.5">
                  <span aria-hidden="true" className="font-bold text-warning">
                    —
                  </span>
                  <GlossaryText text={p} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="practical-heading" className="mt-10">
        <SectionHeading id="practical-heading">
          Testing this yourself
        </SectionHeading>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="kit-panel p-4">
            <dt className="text-lg font-bold text-foreground">Platform / testability</dt>
            <dd className="mt-1.5 text-base leading-relaxed text-foreground/90">
              <GlossaryText text={s.platformTestability} />
            </dd>
          </div>
          <div className="kit-panel p-4">
            <dt className="text-lg font-bold text-foreground">Data needed</dt>
            <dd className="mt-1.5 text-base leading-relaxed text-foreground/90">
              <GlossaryText text={s.dataRequirement} />
            </dd>
          </div>
        </dl>
      </section>

      {/* Now that the whole explanation is behind you — the live demo. */}
      <section aria-labelledby="simulator-heading" className="mt-10">
        <SectionHeading id="simulator-heading">
          {simulatorTitle}
        </SectionHeading>
        <div className="mt-5">{simulator}</div>
      </section>

      {/* Right after the live demo — not another slider, a test. Seeing
          the signal on command (the simulator above) is a different skill
          from spotting one on an unlabelled chart, which is the actual
          real-world task. */}
      <section aria-labelledby="quiz-heading" className="mt-10">
        <SectionHeading id="quiz-heading">
          {quizTitle}
        </SectionHeading>
        <div className="mt-5">{quiz}</div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <MarkDoneButton kind="quiz" id={s.slug} label="Mark this quiz as done" doneLabel="Quiz done" />
          <p className="meta">Your call — it&apos;s a learning tick, not a score. Shows on the Strategies page and in My Hub.</p>
        </div>
      </section>

      {s.videos.length > 0 && (
        <section aria-labelledby="videos-heading" className="mt-10 max-w-3xl">
          <SectionHeading id="videos-heading">
            Watch and learn
          </SectionHeading>
          <p className="meta mt-2">
            From outside creators we don&apos;t control or fact-check — judge the content on its own merits.
          </p>
          <ul className="mt-4 space-y-4">
            {s.videos.map((v) => {
              const thumbnail = youtubeThumbnail(v.url);
              return (
                <li
                  key={v.url}
                  className="kit-panel p-4"
                >
                  <p className="text-lg font-bold text-foreground">{v.title}</p>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener"
                    className="group relative mt-3 block aspect-video w-full max-w-sm overflow-hidden rounded-lg border border-border bg-surface-2"
                  >
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt={`Thumbnail for ${v.title}`}
                        fill
                        sizes="(min-width: 640px) 24rem, 100vw"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-sm text-muted">
                        Watch on YouTube
                      </span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
                      <span className="flex size-12 items-center justify-center rounded-full bg-gold-fill text-gold-ink">
                        <PlayIcon className="size-5" />
                      </span>
                    </span>
                  </a>
                  {v.note && (
                    <p className="mt-3 max-w-sm text-base leading-relaxed text-muted">
                      <GlossaryText text={v.note} />
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {s.markets.length > 0 && (
        <section aria-labelledby="tags-heading" className="mt-10">
          <SectionHeading id="tags-heading">
            Markets
          </SectionHeading>
          <ul className="mt-4 flex flex-wrap gap-2">
            {s.markets.map((m) => (
              <li key={m} className="pill">
                {STRATEGY_MARKET_LABELS[m]}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="meta mt-10 max-w-3xl">
        This page describes how {s.name} is traditionally defined and taught. It is not a
        recommendation to use it, not financial advice, and not a claim that it will make you money.
        Markets involve real risk of loss. See the full{" "}
        <a href="/disclaimer" className="text-accent hover:underline">
          disclaimer
        </a>
        .
      </p>
    </>
  );
}
