"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import Picker from "@/components/Picker";
import { CURRENCIES, isCurrencyCode } from "@/lib/currencies";

// Header dropdown for the display currency. Uses the site's own Picker, so
// it looks and behaves like every other dropdown (a floating list on
// desktop, a bottom sheet on phones).
const OPTIONS = CURRENCIES.map((c) => ({ value: c.code, label: c.code, meta: c.name }));

export default function CurrencySelect() {
  const { code, setCode } = useCurrency();
  return (
    <Picker
      ariaLabel="Show prices in"
      sheetTitle="Show prices in"
      options={OPTIONS}
      value={code}
      searchable={false}
      onChange={(next) => {
        if (isCurrencyCode(next)) setCode(next);
      }}
      className="w-[6rem] shrink-0"
    />
  );
}
