"use client";

import { ChevronDown } from "lucide-react";
import { useCurrency } from "@/components/CurrencyProvider";
import { CURRENCIES, isCurrencyCode } from "@/lib/currencies";

// Header dropdown for the display currency. A real <select> (so keyboards,
// screen readers and phone pickers all work) laid invisibly over a short
// "GBP ▾" label, which keeps it small enough for the phone header.
export default function CurrencySelect() {
  const { code, setCode } = useCurrency();
  return (
    <label className="relative flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-accent)]">
      <span className="sr-only">Show prices in</span>
      <span aria-hidden="true" className="flex items-center gap-1">
        {code}
        <ChevronDown className="size-3.5" />
      </span>
      <select
        value={code}
        onChange={(event) => {
          if (isCurrencyCode(event.target.value)) setCode(event.target.value);
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} · {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
