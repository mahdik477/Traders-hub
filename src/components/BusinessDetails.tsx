import { BUSINESS } from "@/lib/business";
import { SITE_NAME } from "@/lib/sections";

/** Who runs the site and how to reach them. Lines we don't have yet are left out. */
export default function BusinessDetails() {
  const rows: [string, React.ReactNode][] = [["Website", SITE_NAME]];
  if (BUSINESS.legalName) rows.push(["Business name", BUSINESS.legalName]);
  if (BUSINESS.licence) rows.push(["Licence", BUSINESS.licence]);
  if (BUSINESS.address) rows.push(["Address", BUSINESS.address]);
  rows.push([
    "Email",
    <a key="email" href={`mailto:${BUSINESS.supportEmail}`} className="text-accent underline">
      {BUSINESS.supportEmail}
    </a>,
  ]);
  if (BUSINESS.phone) {
    rows.push([
      "Phone",
      <a key="phone" href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, "")}`} className="text-accent underline">
        {BUSINESS.phone}
      </a>,
    ]);
  }
  return (
    <dl className="divide-y divide-border border-y border-border">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="text-muted">{label}</dt>
          <dd className="font-medium break-words text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
