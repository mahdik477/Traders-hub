import type { Metadata } from "next";
import PageIntro from "@/components/PageIntro";
import { SITE_NAME } from "@/lib/sections";
import { BUSINESS, placeholder } from "@/lib/business";

// DRAFT: do not merge to main until the business details in
// src/lib/business.ts are confirmed and a UAE lawyer has approved the wording.

export const metadata: Metadata = {
  title: "Contact",
  description: `How to reach the ${SITE_NAME} team.`,
};

function EmailLink({ email, label }: { email: string | null; label: string }) {
  if (!email) return <span className="text-foreground">{placeholder(null, label)}</span>;
  return (
    <a href={`mailto:${email}`} className="text-accent hover:underline">
      {email}
    </a>
  );
}

export default function ContactPage() {
  return (
    <div className="max-w-3xl">
      <PageIntro eyebrow="Contact" title={<>Contact us</>} />
      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">Email</h2>
          <p className="mt-2">
            General questions, corrections and listing requests: <EmailLink email={BUSINESS.contactEmail} label="Contact email" />
          </p>
          <p className="mt-2">
            Privacy and data requests: <EmailLink email={BUSINESS.privacyEmail ?? BUSINESS.contactEmail} label="Privacy email" />
          </p>
          <p className="meta mt-2">We aim to reply within a few working days.</p>
        </section>
        <section>
          <h2 className="section-title text-foreground">What we can help with</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-subtle">
            <li>A price, rule or promo code on the site that looks wrong or out of date.</li>
            <li>A provider asking to be added, corrected or removed.</li>
            <li>Your account, or a request about your personal data.</li>
          </ul>
        </section>
        <section>
          <h2 className="section-title text-foreground">What we can&apos;t help with</h2>
          <p className="mt-2">
            We can&apos;t give personal trading or investment advice, and we can&apos;t resolve problems with a firm,
            broker, course or group you have signed up with. Please contact that provider directly.
          </p>
        </section>
        <section>
          <h2 className="section-title text-foreground">Business details</h2>
          <dl className="mt-2 space-y-1">
            <div>
              <dt className="inline text-foreground">Operated by: </dt>
              <dd className="inline">{placeholder(BUSINESS.legalName, "Business name")}</dd>
            </div>
            <div>
              <dt className="inline text-foreground">Licence: </dt>
              <dd className="inline">
                {placeholder(BUSINESS.licensingAuthority, "Licensing authority")}, no.{" "}
                {placeholder(BUSINESS.licenceNumber, "licence number")}
              </dd>
            </div>
            <div>
              <dt className="inline text-foreground">Address: </dt>
              <dd className="inline">{placeholder(BUSINESS.address, "Registered address")}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
