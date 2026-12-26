"use client";

import Link from "next/link";
import { useState } from "react";
import { useCurrency } from "@/components/CurrencyProvider";
import HomeLogo from "./HomeLogo";
import styles from "./home.module.css";

export type FeeFirm = {
  id: string;
  name: string;
  logo: string | null;
  logoBg: "white" | "dark";
  currency: string;
  /** Lowest-priced account per size (by full price). No entry = size not sold. */
  fees: Record<number, { full: number; promo: number | null; label: string | null; monthly: boolean }>;
};

const SHOWN = 3;

/** Drag to an account size and see the lowest fees among our partner firms. */
export default function FeeSlider({ firms, sizes }: { firms: FeeFirm[]; sizes: number[] }) {
  const { convert, format } = useCurrency();
  const [at, setAt] = useState(Math.max(0, sizes.indexOf(50000)));
  const size = sizes[at];
  const short = (n: number) => `${n / 1000}K`;

  const ranked = firms
    .filter((firm) => firm.fees[size])
    .map((firm) => {
      const fee = firm.fees[size];
      return { firm, fee, full: convert(fee.full, firm.currency, "USD"), low: convert(fee.promo ?? fee.full, firm.currency, "USD") };
    })
    .sort((a, b) => a.low - b.low || a.firm.name.localeCompare(b.firm.name));
  const longest = Math.max(1, ...ranked.slice(0, SHOWN).map((row) => row.full));

  return (
    <>
      <p className={styles.size}>
        <strong>${short(size)}</strong> account
      </p>
      <input
        type="range"
        className={styles.range}
        min={0}
        max={sizes.length - 1}
        step={1}
        value={at}
        onChange={(event) => setAt(Number(event.target.value))}
        aria-label="Account size"
        aria-valuetext={`$${short(size)}`}
      />
      <div className={styles.ticks} aria-hidden="true">
        {sizes.map((n) => (
          <span key={n}>{short(n)}</span>
        ))}
      </div>
      <ul className={styles.fees} style={{ "--rows": Math.min(SHOWN, ranked.length) } as React.CSSProperties}>
        {firms.map((firm) => {
          const place = ranked.findIndex((row) => row.firm.id === firm.id);
          const shown = place >= 0 && place < SHOWN;
          const fee = firm.fees[size];
          const month = fee?.monthly ? "/mo" : "";
          return (
            <li key={firm.id} className={styles.fee} data-shown={shown || undefined} style={{ "--place": shown ? place : SHOWN } as React.CSSProperties}>
              <Link href={`/funded-accounts/${firm.id}`} className={styles.feeLink}>
                <HomeLogo src={firm.logo} dark={firm.logoBg === "dark"} name={firm.name} />
                <span>
                  <span className={styles.feeTop}>
                    <b>{firm.name}</b>
                    <small>{fee?.promo != null ? fee.label : null}</small>
                  </span>
                  <span className={styles.bar} style={{ width: fee ? `${Math.min(100, (convert(fee.full, firm.currency, "USD") / longest) * 100)}%` : 0 }}>
                    <i style={{ width: fee?.promo != null ? `${(fee.promo / fee.full) * 100}%` : "100%" }} />
                  </span>
                </span>
                <span className={styles.price}>
                  {fee && (
                    <>
                      <strong>
                        {format(fee.full, firm.currency)}
                        {month}
                      </strong>
                      {fee.promo != null && (
                        <>
                          {format(fee.promo, firm.currency)}
                          {month}
                        </>
                      )}
                    </>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
