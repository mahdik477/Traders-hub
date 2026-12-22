"use client";

import { usePathname, useRouter } from "next/navigation";
import { START_TOUR_EVENT } from "@/components/SiteTour";

// Footer link that restarts the guided tour from step 1. The tour only
// runs on the homepage, so from any other page this goes there first.
export default function TourLink({
  className = "underline hover:text-foreground",
  label = "Take the tour",
}: {
  className?: string;
  label?: string;
} = {}) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (pathname === "/") window.dispatchEvent(new Event(START_TOUR_EVENT));
        else router.push("/?tour=1");
      }}
    >
      {label}
    </button>
  );
}
