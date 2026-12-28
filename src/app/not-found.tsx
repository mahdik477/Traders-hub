import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageIntro title="Page not found" lede="This link is wrong, or the page has moved." />
      <Link href="/" className="btn btn-primary mt-8">
        Back to the homepage
      </Link>
    </>
  );
}
