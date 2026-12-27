import type { Metadata } from "next";
import CourseDirectory from "@/components/CourseDirectory";
import { courses } from "@/lib/courses";
import { providers } from "@/lib/providers";
import { getSection } from "@/lib/sections";
import SectionTop from "@/components/blocks/SectionTop";
import Blocks from "@/components/blocks/Blocks";
import { LEARN_TOPICS } from "@/lib/learn-topics";
import { strategies } from "@/lib/strategies";

const section = getSection("courses");

export const metadata: Metadata = {
  title: section.title,
  description: section.summary,
};

export default function CoursesPage() {
  return (
    <>
      <SectionTop title={section.title} facts={[`${courses.length + providers.length} courses and providers`]} />
      <Blocks
        label="More ways to learn"
        cols={3}
        className="mt-2"
        items={[
          { key: "learn", href: "/learn", big: LEARN_TOPICS.length, label: "Free lessons", note: "Written by us", tone: "ivory" },
          { key: "strategies", href: "/strategies", big: strategies.length, label: "Strategies", note: "A practice chart and quiz in each", tone: "gold" },
          { key: "compare", href: "/courses/compare", big: "Compare", label: "Courses side by side", note: "Price, platforms and what is included", tone: "umber" },
        ]}
      />

      <div id="browse" className="mt-6 scroll-mt-20">
        <CourseDirectory courses={courses} providers={providers} />
      </div>
    </>
  );
}
