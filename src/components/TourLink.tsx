"use client";

import { usePathname, useRouter } from "next/navigation";
import { START_TOUR_EVENT } from "@/components/SiteTour";

// Footer link that restarts the guided tour from step 1. The tour only
// runs on the homepage, so from any other page this goes there first.
export default function TourLink() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <button
      type="button"
      className="underline hover:text-foreground"
      onClick={() => {
        if (pathname === "/") window.dispatchEvent(new Event(START_TOUR_EVENT));
        else router.push("/?tour=1");
      }}
    >
      Take the tour
    </button>
  );
}
