"use client";

import Link from "next/link";
import ManageBilling from "@/components/pro/ManageBilling";
import { usePro } from "@/components/pro/ProProvider";
import { PRO_NAME } from "@/lib/pro/plan";

export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** My Hub: the plan someone is on, or a way to see Pro. Shown to everyone, signed in or not. */
export default function ProPanel() {
  const { ready, open, pro, hasBilling, paymentProblem, renewsAt, endsAt, testMode } = usePro();

  return (
    <section aria-label={PRO_NAME} className="kit-panel p-5">
      <p className="font-semibold text-foreground">{ready && !pro ? "Free account" : PRO_NAME}</p>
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
        <>
          {ready && !open && <p className="meta mt-2">{PRO_NAME} isn&apos;t on sale yet.</p>}
          <Link href="/pro" className={`btn mt-3 w-full ${open ? "btn-primary" : "btn-outline"}`}>
            See {PRO_NAME}
          </Link>
        </>
      )}
      {hasBilling && <ManageBilling className="mt-3 w-full" />}
      {testMode && (open || hasBilling) && <p className="meta mt-3">Test mode: no real money is taken.</p>}
    </section>
  );
}
