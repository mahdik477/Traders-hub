"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import VisitSiteLink from "@/components/VisitSiteLink";

// Appears once the visitor has scrolled past the hero, so the CTA stays
// reachable on a long page without pinning anything at the very top.
export default function StickyVisitBar({
  courseName,
  logo,
  logoBg = "white",
  price,
  visitHref,
  visitLabel = "Visit site",
  visitSponsored = true,
  wideLogo = false,
  quiet = false,
}: {
  courseName: string;
  logo: string | null;
  logoBg?: "white" | "dark";
  price: string | null;
  visitHref: string | null;
  visitLabel?: string;
  /** False when the button is the firm's public website, not an affiliate link. */
  visitSponsored?: boolean;
  /** Wider tile for wordmarks. Courses leave this off. */
  wideLogo?: boolean;
  /** Flat bar for broker pages. Courses and tools keep the floating card. */
  quiet?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 420);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visitHref) return null;

  return (
    <div
      aria-hidden={!visible}
      className={`tray-bottom fixed inset-x-0 z-40 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className={quiet ? "border-t border-border bg-background/[0.97]" : "container-page pb-4"}>
        <div
          className={`flex items-center gap-3 ${
            quiet ? "container-page py-3" : "rounded-xl border border-border bg-surface/[0.97] p-3 shadow-glow sm:p-4"
          }`}
        >
          {logo && (
            <div
              className={`flex shrink-0 items-center justify-center rounded-lg p-1.5 ${
                wideLogo ? "h-10 w-24" : "size-10"
              } ${logoBg === "dark" ? "bg-black" : "bg-white"}`}
            >
              <Image
                src={logo}
                alt=""
                width={wideLogo ? 96 : 40}
                height={40}
                className="h-auto max-h-7 w-auto max-w-full object-contain"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{courseName}</p>
            {price && <p className="meta">{price}</p>}
          </div>
          <VisitSiteLink href={visitHref} firmName={courseName} label={visitLabel} sponsored={visitSponsored} className="shrink-0" />
        </div>
      </div>
    </div>
  );
}
