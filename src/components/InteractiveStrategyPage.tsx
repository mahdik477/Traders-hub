import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import StrategyBackLink from "@/components/StrategyBackLink";
import StrategyWalkthrough from "@/components/StrategyWalkthrough";
import GlossaryText from "@/components/GlossaryText";
import SaveButton from "@/components/SaveButton";
import TrackView from "@/components/TrackView";
import MarkDoneButton from "@/components/MarkDoneButton";
import { PlayIcon } from "@/components/icons";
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

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="section-title scroll-mt-24 text-foreground">
      {children}
    </h2>
  );
}

// Label on the left, explanation on the right, a line between each. Used for
// the rules, the market conditions and the per-market notes.
function Rows({ rows }: { rows: { label: string; text: string }[] }) {
  return (
    <dl className="mt-4 divide-y divide-border border-y border-border">
      {rows.map((row) => (
        <div key={row.label} className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
          <dt className="font-semibold text-foreground">{row.label}</dt>
          <dd className="mt-1 max-w-3xl leading-relaxed text-foreground/90 sm:mt-0">
            <GlossaryText text={row.text} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function QuickNav({ items }: { items: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Jump to section" className="mt-4 flex flex-wrap gap-x-5">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="inline-flex min-h-11 items-center text-sm text-muted underline decoration-border-strong underline-offset-4 hover:text-accent"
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
  simulatorTitle = "Try it on a practice chart",
  quiz,
  quizTitle = "Test yourself",
}: {
  slug: string;
  /** Leave out for a strategy that has no practice chart yet. */
  simulator?: ReactNode;
  simulatorTitle?: string;
  quiz?: ReactNode;
  quizTitle?: string;
}) {
  const s = getStrategy(slug);
  if (!s) notFound();

  return (
    <>
      <StrategyBackLink />
      <TrackView kind="strategy" id={s.slug} />

      <header className="mt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          {/* A name such as "Accumulation/Distribution" may only break after the slash. */}
          <h1 className="page-title min-w-0 break-words">
            {s.name.split("/").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && (
                  <>
                    /<wbr />
                  </>
                )}
                {part}
              </Fragment>
            ))}
          </h1>
          <SaveButton kind="strategy" id={s.slug} name={s.name} variant="label" />
        </div>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
          <GlossaryText text={s.publicTeaser} />
        </p>
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {[
            ["Style", STRATEGY_CATEGORY_LABELS[s.category]],
            ["Difficulty", STRATEGY_DIFFICULTY_LABELS[s.difficulty]],
            ["Execution", STRATEGY_EXECUTION_LABELS[s.executionType]],
          ].map(([label, value]) => (
            <div key={label} className="flex gap-1.5">
              <dt className="text-subtle">{label}:</dt>
              <dd className="font-medium text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        {s.controversyFlag && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-warning">
            Traders disagree about this method. Read the market conditions and pitfalls below before you try it.
          </p>
        )}
      </header>

      <QuickNav
        items={[
          { href: "#concept-heading", label: "What it is" },
          { href: "#rules-heading", label: "Rules" },
          ...(s.stepByStep.length > 0 ? [{ href: "#walkthrough-heading", label: "Step by step" }] : []),
          { href: "#conditions-heading", label: "Market conditions" },
          ...(simulator ? [{ href: "#simulator-heading", label: "Practice chart" }] : []),
          ...(quiz ? [{ href: "#quiz-heading", label: "Test yourself" }] : []),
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
        <SectionHeading id="concept-heading">What it is</SectionHeading>
        <div className="mt-3 text-base leading-relaxed text-foreground sm:text-lg">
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
            {s.image.kind === "synthetic" && " Drawn with made-up prices, not a real trade."}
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
          <Rows
            rows={[
              { label: "Entry", text: s.rules.entry },
              { label: "Exit", text: s.rules.exit },
              { label: "Stop", text: s.rules.stop },
            ]}
          />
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
      </section>

      {s.stepByStep.length > 0 && (
        <section aria-labelledby="walkthrough-heading" className="mt-10">
          <SectionHeading id="walkthrough-heading">
            Step by step: how to trade this
          </SectionHeading>
          <p className="meta mt-2 max-w-2xl">
            {s.stepByStep.length} steps. Tick each one off once you understand it.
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
          <Rows
            rows={Object.entries(s.assetClassNotes).map(([market, note]) => ({
              label: STRATEGY_MARKET_LABELS[market as keyof typeof STRATEGY_MARKET_LABELS] ?? market,
              text: note,
            }))}
          />
        </section>
      )}

      <section aria-labelledby="conditions-heading" className="mt-10">
        <SectionHeading id="conditions-heading">
          Market conditions
        </SectionHeading>
        <Rows
          rows={[
            { label: "Works best", text: s.marketConditions.worksBest },
            { label: "Struggles", text: s.marketConditions.struggles },
            { label: "How it often fails", text: s.marketConditions.failureModes },
          ]}
        />
        {s.commonPitfalls.length > 0 && (
          <div className="mt-6 max-w-3xl">
            <h3 className="text-lg font-semibold text-foreground">Common pitfalls</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-foreground/90 marker:text-subtle">
              {s.commonPitfalls.map((p) => (
                <li key={p}>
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
        <Rows
          rows={[
            { label: "Where to test it", text: s.platformTestability },
            { label: "Data needed", text: s.dataRequirement },
          ]}
        />
      </section>

      {/* Now that the whole explanation is behind you — the live demo. */}
      {simulator && (
        <section aria-labelledby="simulator-heading" className="mt-10">
          <SectionHeading id="simulator-heading">
            {simulatorTitle}
          </SectionHeading>
          <div className="mt-5">{simulator}</div>
        </section>
      )}

      {/* Right after the live demo — not another slider, a test. Seeing
          the signal on command (the simulator above) is a different skill
          from spotting one on an unlabelled chart, which is the actual
          real-world task. */}
      {quiz && (
        <section aria-labelledby="quiz-heading" className="mt-10">
          <SectionHeading id="quiz-heading">
            {quizTitle}
          </SectionHeading>
          <div className="mt-5">{quiz}</div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <MarkDoneButton kind="quiz" id={s.slug} label="Mark this quiz as done" doneLabel="Quiz done" />
            <p className="meta">This only marks it as done for you.</p>
          </div>
        </section>
      )}

      {s.videos.length > 0 && (
        <section aria-labelledby="videos-heading" className="mt-10 max-w-3xl">
          <SectionHeading id="videos-heading">
            Watch and learn
          </SectionHeading>
          <p className="meta mt-2">
            These are by outside creators. We don&apos;t control or fact-check them.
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
        <p className="mt-10 text-sm text-muted">
          <span className="font-semibold text-foreground">Markets: </span>
          {s.markets.map((m) => STRATEGY_MARKET_LABELS[m]).join(", ")}
        </p>
      )}

      <p className="meta mt-10 max-w-3xl">
        This page describes how {s.name} is traditionally defined and taught. It is not a
        recommendation to use it, not financial advice, and not a claim that it will make you money.
        Past performance does not indicate future results, and you can lose money. See the full{" "}
        <a href="/disclaimer" className="text-accent hover:underline">
          disclaimer
        </a>
        .
      </p>
    </>
  );
}
