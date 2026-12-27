"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import ManageBilling from "@/components/pro/ManageBilling";
import { usePro } from "@/components/pro/ProProvider";
import { useStripeRedirect } from "@/components/pro/useStripeRedirect";
import { PRO_NAME } from "@/lib/pro/plan";

/** The button under the price on /pro. `onSale` is decided on the server. */
export default function ProCheckout({
  onSale,
  price,
}: {
  onSale: boolean;
  price: { amount: string; period: string } | null;
}) {
  const { status } = useAuth();
  const { pro, ready } = usePro();
  const { go, busy, error } = useStripeRedirect("/api/pro/checkout");

  if (pro) {
    return (
      <>
        <p className="mb-3 font-semibold text-foreground">You&apos;re on {PRO_NAME}.</p>
        <ManageBilling className="w-full" />
      </>
    );
  }

  if (!onSale || !price || status === "disabled") {
    return (
      <button type="button" disabled className="btn btn-outline w-full disabled:opacity-60">
        Not on sale yet
      </button>
    );
  }

  if (status === "signed-out") {
    return (
      <>
        <Link href="/sign-up?next=/pro" className="btn btn-primary w-full">
          Create an account to get Pro
        </Link>
        <p className="meta mt-3">
          Already have one?{" "}
          <Link href="/sign-in?next=/pro" className="text-accent underline">
            Sign in
          </Link>
        </p>
      </>
    );
  }

  const checking = status === "loading" || !ready;
  return (
    <>
      <button type="button" onClick={go} disabled={busy || checking} className="btn btn-primary w-full disabled:opacity-60">
        {busy ? "Opening secure payment…" : `Get ${PRO_NAME}`}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      <p className="meta mt-3">
        You pay {price.amount} today, then {price.amount} automatically every {price.period} until you cancel. By subscribing you agree to
        our{" "}
        <Link href="/terms" className="text-accent underline">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/refunds" className="text-accent underline">
          refund policy
        </Link>
        .
      </p>
    </>
  );
}
