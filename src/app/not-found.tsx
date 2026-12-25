import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { sections } from "@/lib/sections";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="max-w-2xl">
      <PageIntro
        title="We can't find that page"
        lede="The link may be old, or the listing may have been removed. Try one of these instead."
      />
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {sections.map((section) => (
          <li key={section.slug}>
            <Link
              href={`/${section.slug}`}
              className="flex min-h-12 items-center font-medium text-foreground hover:text-accent"
            >
              {section.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link href="/" className="text-accent underline underline-offset-4">
          Go to the homepage
        </Link>
      </p>
    </div>
  );
}
