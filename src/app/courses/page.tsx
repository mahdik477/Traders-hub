import type { Metadata } from "next";
import Link from "next/link";
import CourseDirectory from "@/components/CourseDirectory";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import { getSection } from "@/lib/sections";
import { BookIcon } from "@/components/icons";
import PageIntro from "@/components/PageIntro";

const section = getSection("courses");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function CoursesPage() {
  return (
    <>
      <PageIntro
        size="lg"
        eyebrow="Trading education"
        title={<>{section.title}</>}
        lede={<>What each course covers, how it&apos;s delivered and what it costs — plus independent
            Trustpilot ratings, not just the provider&apos;s own claims. We don&apos;t verify
            trading performance or results.</>}
      >
        <div className="flex flex-wrap items-center gap-3">
            <a href="#browse" className="btn btn-primary">
              <BookIcon className="size-4" />
              Browse all courses
            </a>
            <Link href="/strategies" className="btn btn-outline">
              Prefer to learn for free? Try a strategy
            </Link>
          </div>
      </PageIntro>

      <div id="browse" className="mt-6 scroll-mt-20 border-t border-border pt-10">
        <CourseDirectory courses={courses} providers={providers} />
      </div>
    </>
  );
}
