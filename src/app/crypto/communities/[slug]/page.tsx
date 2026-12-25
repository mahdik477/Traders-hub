import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MemeCommunityDetail from "@/components/MemeCommunityDetail";
import { getMemeCommunity, memeCommunities, relatedMemeCommunities } from "@/lib/memecoin-communities";
import { getSection } from "@/lib/sections";

export const dynamicParams = false;

export function generateStaticParams() {
  return memeCommunities.map((community) => ({ slug: community.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const community = getMemeCommunity((await params).slug);
  if (!community) return {};
  return {
    title: `${community.name} — ${getSection("crypto").title}`,
    description: community.description,
  };
}

export default async function MemeCommunityPage({ params }: { params: Promise<{ slug: string }> }) {
  const community = getMemeCommunity((await params).slug);
  if (!community) notFound();
  return <MemeCommunityDetail community={community} related={relatedMemeCommunities(community)} />;
}
