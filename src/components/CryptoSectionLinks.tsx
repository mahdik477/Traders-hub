import Link from "next/link";

const LINKS = [
  { href: "/crypto/find-exchange", label: "Find an exchange" },
  { href: "/crypto/fee-calculator", label: "Fee calculator" },
  { href: "/crypto/uae-guide", label: "First crypto in the UAE" },
];

export default function CryptoSectionLinks() {
  return (
    <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
      {LINKS.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:text-accent">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
