"use client";

import Link from "next/link";
import ManageBilling from "@/components/pro/ManageBilling";
import { usePro } from "@/components/pro/ProProvider";
import { PRO_NAME } from "@/lib/pro/plan";

export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** My Hub: the plan someone is on. Hidden until Pro is on sale, unless they already have billing. */
export default function ProPanel() {
  const { ready, open, pro, hasBilling, paymentProblem, renewsAt, endsAt, testMode } = usePro();
  if (!ready || (!open && !hasBilling)) return null;

  return (
    <section aria-label="Your plan" className="kit-panel p-5">
      <p className="font-semibold text-foreground">{pro ? PRO_NAME : "Free account"}</p>
      {pro ? (
        <>
          {paymentProblem && (
            <p className="mt-2 text-sm text-warning">
              Your last payment didn&apos;t go through. Update your card to keep Pro.
            </p>
          )}
          {endsAt && <p className="meta mt-2">Cancelled. You keep Pro until {longDate(endsAt)} and won&apos;t be charged again.</p>}
          {renewsAt && !paymentProblem && <p className="meta mt-2">Next payment on {longDate(renewsAt)}.</p>}
        </>
      ) : (
        open && (
          <Link href="/pro" className="btn btn-primary mt-3 w-full">
            See {PRO_NAME}
          </Link>
        )
      )}
      {hasBilling && <ManageBilling className="mt-3 w-full" />}
      {testMode && <p className="meta mt-3">Test mode: no real money is taken.</p>}
    </section>
  );
}
