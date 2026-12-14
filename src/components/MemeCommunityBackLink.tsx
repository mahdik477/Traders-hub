"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { memeCommunityListingHref } from "@/lib/memecoin-community-links";

function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} className="back-link">
      <ChevronLeft className="size-4" aria-hidden="true" />
      Back to communities
    </Link>
  );
}

function BackFromQuery() {
  const from = useSearchParams().get("from");
  return <BackLink href={memeCommunityListingHref(from)} />;
}

export default function MemeCommunityBackLink() {
  return (
    <Suspense fallback={<BackLink href="/crypto/communities" />}>
      <BackFromQuery />
    </Suspense>
  );
}
