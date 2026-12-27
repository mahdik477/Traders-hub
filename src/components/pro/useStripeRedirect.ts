"use client";

import { useState } from "react";

const MESSAGES: Record<string, string> = {
  "not-open": "Pro isn't on sale just now. You haven't been charged.",
  "signed-out": "Your sign-in has expired. Sign in again, then try once more.",
  age: "Confirm you're 18 or over first. Refresh the page to see the question.",
  "no-billing": "We couldn't find a plan on this account.",
};
const FAILED = "We couldn't reach the payment service. You haven't been charged. Try again in a minute.";

/** Ask our server for a Stripe page, then go there. */
export function useStripeRedirect(endpoint: "/api/pro/checkout" | "/api/pro/portal") {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setError(null);
    const res = await fetch(endpoint, { method: "POST" }).catch(() => null);
    const body: { url?: string; problem?: string } = (await res?.json().catch(() => null)) ?? {};
    if (body.url) {
      window.location.assign(body.url);
      return; // stay busy while the browser leaves the page
    }
    setError(MESSAGES[body.problem ?? ""] ?? FAILED);
    setBusy(false);
  }

  return { go, busy, error };
}
