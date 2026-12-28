"use client";

import { usePro } from "@/components/pro/ProProvider";
import { PRO_NAME } from "@/lib/pro/plan";

/** The message at the top of My Hub when someone has just come back from Stripe. */
export function ProNotice() {
  const { billingReturn } = usePro();
  if (billingReturn !== "welcome" && billingReturn !== "confirming") return null;
  return (
    <div role="status" className="kit-panel p-5">
      {billingReturn === "welcome" ? (
        <>
          <p className="text-lg font-semibold text-foreground">You&apos;re on {PRO_NAME}</p>
          <p className="meta mt-1">Your payment went through. You can change or cancel your plan from this page at any time.</p>
        </>
      ) : (
        <>
          <p className="text-lg font-semibold text-foreground">Confirming your payment</p>
          <p className="meta mt-1">
            This usually takes a few seconds. If Pro hasn&apos;t appeared in a few minutes, refresh the page. Please
            don&apos;t pay again.
          </p>
        </>
      )}
    </div>
  );
}
