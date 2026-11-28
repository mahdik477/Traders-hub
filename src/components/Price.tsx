"use client";

import { useCurrency } from "@/components/CurrencyProvider";

// A price from a server-rendered page, shown in the visitor's chosen
// currency. `from` is the currency the firm lists it in.
export default function Price({ amount, from, suffix = "" }: { amount: number; from: string; suffix?: string }) {
  const { format } = useCurrency();
  return (
    <>
      {format(amount, from)}
      {suffix}
    </>
  );
}
