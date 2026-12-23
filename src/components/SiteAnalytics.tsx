"use client";

import { useEffect } from "react";
import { pageview } from "@vercel/analytics";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { cleanAnalyticsUrl, partnerClickPath } from "@/lib/partner-click";

function beforeSend(event: BeforeSendEvent): BeforeSendEvent {
  return { ...event, url: cleanAnalyticsUrl(event.url) };
}

// Counts page views and clicks on partner links. No cookies. What it collects
// is described on /privacy: change that page whenever this changes.
export default function SiteAnalytics() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      // "auxclick" also fires for the right button, which only opens a menu.
      if (event.type === "auxclick" && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      const partner = event.target.closest<HTMLElement>("a[data-partner]")?.dataset.partner;
      if (!partner) return;
      pageview({ route: "/partner-click/[partner]", path: partnerClickPath(partner) });
    }
    // Capture phase, so a card that stops the click bubbling can't hide it.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return <Analytics beforeSend={beforeSend} />;
}
