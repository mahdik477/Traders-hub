import type { Metadata } from "next";
import CourseCompare from "@/components/CourseCompare";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Compare courses",
  description: "Compare trading courses side by side: pricing, markets, platforms and ratings.",
};

export default function CompareCoursesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Courses"
        back={{ href: "/courses", label: "All courses" }}
        title={<>Compare courses</>}
        lede={<>Compare courses side by side on price, platforms and what&apos;s included.</>}
      />
      <CourseCompare courses={courses} providers={providers} />
    </>
  );
}
