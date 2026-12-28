"use client";

import { useStripeRedirect } from "@/components/pro/useStripeRedirect";

/** Opens Stripe's billing page: cancel, change card, download invoices. */
export default function ManageBilling({ className = "" }: { className?: string }) {
  const { go, busy, error } = useStripeRedirect("/api/pro/portal");
  return (
    <>
      <button type="button" onClick={go} disabled={busy} className={`btn btn-outline disabled:opacity-60 ${className}`}>
        {busy ? "Opening…" : "Manage or cancel"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
