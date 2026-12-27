"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { NO_PRO, type ProStatus } from "@/lib/pro/plan";

// The one place the site learns whether the signed-in person is on Pro. Used
// for the account icon and the Pro labels. Asks our own server, which reads
// the row Stripe keeps up to date; nothing in the browser can switch Pro on.

export type BillingReturn = "welcome" | "confirming" | "updated" | null;

type ProContextValue = ProStatus & {
  /** False until the first answer arrives. */
  ready: boolean;
  /** Set when the person has just come back from Stripe. */
  billingReturn: BillingReturn;
};

const ProContext = createContext<ProContextValue>({ ...NO_PRO, ready: false, billingReturn: null });

export const usePro = () => useContext(ProContext);

const CONFIRM_TRIES = 5;
const CONFIRM_WAIT_MS = 2000;

const fetchStatus = async (): Promise<ProStatus | null> => {
  const res = await fetch("/api/pro/status").catch(() => null);
  return res?.ok ? res.json() : null;
};

/** Read ?billing= once and tidy it out of the address bar. */
function takeBillingParam(): string | null {
  const url = new URL(window.location.href);
  const value = url.searchParams.get("billing");
  if (value) {
    url.searchParams.delete("billing");
    window.history.replaceState(window.history.state, "", url);
  }
  return value;
}

export default function ProProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const userId = status === "signed-in" ? user?.id : undefined;
  // Kept with the account it belongs to, so signing out or switching account
  // never shows the last person's Pro status.
  const [answer, setAnswer] = useState<{ userId: string; status: ProStatus } | null>(null);
  const [billingReturn, setBillingReturn] = useState<BillingReturn>(null);

  const load = useCallback(async (id: string) => {
    const next = await fetchStatus();
    if (next) setAnswer({ userId: id, status: next });
    return next;
  }, []);

  useEffect(() => {
    if (!userId) return;
    let stopped = false;

    async function run(id: string) {
      const back = takeBillingParam();
      if (!back) return void load(id);

      // Just back from Stripe: ask our server to check with Stripe now
      // rather than waiting for Stripe's own message to arrive.
      if (back === "welcome") setBillingReturn("confirming");
      for (let i = 0; i < CONFIRM_TRIES && !stopped; i++) {
        await fetch("/api/pro/sync", { method: "POST" }).catch(() => null);
        const next = await load(id);
        if (back !== "welcome") return setBillingReturn("updated");
        if (next?.pro) return setBillingReturn("welcome");
        await new Promise((r) => setTimeout(r, CONFIRM_WAIT_MS));
      }
    }
    run(userId);
    return () => {
      stopped = true;
    };
  }, [userId, load]);

  const value = useMemo<ProContextValue>(() => {
    const mine = answer && answer.userId === userId ? answer.status : null;
    return { ...(mine ?? NO_PRO), ready: !!mine, billingReturn: userId ? billingReturn : null };
  }, [answer, userId, billingReturn]);

  return <ProContext.Provider value={value}>{children}</ProContext.Provider>;
}
