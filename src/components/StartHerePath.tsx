"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress-store";
import { START_HERE_PATH, START_HERE_TRACKED, type PathStage } from "@/lib/start-here";
import { ChevronRightIcon } from "@/components/icons";
import styles from "@/components/blocks/blocks.module.css";

// The guided path, one colour block per stage. Ticks come from the
// browser-side progress store (and the account, once signed in and synced).

function useDoneSet() {
  const progress = useProgress();
  return new Set(progress.map((e) => `${e.kind}:${e.id}`));
}

export function useStartHereProgress() {
  const done = useDoneSet();
  const completed = START_HERE_TRACKED.filter((s) => done.has(`${s.progress!.kind}:${s.progress!.id}`)).length;
  return { completed, total: START_HERE_TRACKED.length, done };
}

export default function StartHerePath() {
  const { completed, total, done } = useStartHereProgress();
  const pct = total ? Math.round((completed / total) * 100) : 0;

  // The first unticked tracked step is where "Continue" points.
  const next = START_HERE_TRACKED.find((s) => !done.has(`${s.progress!.kind}:${s.progress!.id}`)) ?? null;

  return (
    <div className="mt-2">
      <div className="bg-surface p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-foreground" aria-live="polite">
            {completed === 0
              ? "Nothing done yet"
              : completed === total
                ? "All done"
                : `${completed} of ${total} done`}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed} aria-label="Start here progress">
            <div className="path-progress h-full rounded-full bg-gold-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="meta mt-2">Saved in this browser. Create a free account, or sign in, to keep it across devices.</p>
        </div>
        {next && (
          <Link href={next.href} className="btn btn-primary mt-4 shrink-0 sm:mt-0">
            {completed === 0 ? "Start" : "Continue"}: {next.title}
            <ChevronRightIcon className="size-4" />
          </Link>
        )}
      </div>

      <ol className="mt-2 space-y-2">
        {START_HERE_PATH.map((stage) => (
          <Stage key={stage.id} stage={stage} done={done} />
        ))}
      </ol>
    </div>
  );
}

function Stage({ stage, done }: { stage: PathStage; done: Set<string> }) {
  const tracked = stage.steps.filter((s) => s.progress);
  const ticked = tracked.filter((s) => done.has(`${s.progress!.kind}:${s.progress!.id}`)).length;

  return (
    <li className={`${styles.tone} ${styles.stage}`} data-tone={stage.tone}>
      <div>
        <h2 className={styles.stageName}>
          <Link href={stage.href}>{stage.title}</Link>
        </h2>
        <p className={styles.stageNote}>{stage.blurb}</p>
        {ticked > 0 && (
          <p className="mt-3 font-semibold">
            {ticked} of {tracked.length} done
          </p>
        )}
      </div>
      <ol className={styles.steps}>
        {stage.steps.map((step) => {
          const isDone = step.progress ? done.has(`${step.progress.kind}:${step.progress.id}`) : false;
          return (
            <li key={step.href}>
              <Link href={step.href}>
                <b>{step.title}</b>
                {(isDone || step.detail) && <small>{isDone ? "Done" : step.detail}</small>}
              </Link>
            </li>
          );
        })}
      </ol>
    </li>
  );
}

/** Compact version for the homepage band: a progress line and the next step. */
export function StartHereMini() {
  const { completed, total, done } = useStartHereProgress();
  const next = START_HERE_TRACKED.find((s) => !done.has(`${s.progress!.kind}:${s.progress!.id}`));
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="path-progress h-full rounded-full bg-gold-fill" style={{ width: `${total ? (completed / total) * 100 : 0}%` }} />
        </div>
        <p className="meta mt-1.5">
          {completed === 0 ? `${total} short steps, start to finish.` : `${completed} of ${total} steps done.`}
        </p>
      </div>
      <Link href={next ? next.href : "/start-here"} className="btn btn-primary shrink-0">
        {completed === 0 ? "Start here" : next ? "Continue" : "See the path"}
        <ChevronRightIcon className="size-4" />
      </Link>
    </div>
  );
}
