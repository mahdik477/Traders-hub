// "Visit site" button. Callers pass an affiliate link when we earn from the
// listing, or a firm's ordinary website when there is no affiliate link.
// rel="sponsored" and data-partner (click counting, see SiteAnalytics) are
// only for the paid links.
export default function VisitSiteLink({
  href,
  firmName,
  variant = "primary",
  className = "",
  label = "Visit site",
  sponsored = true,
}: {
  href: string;
  firmName: string;
  variant?: "primary" | "outline";
  className?: string;
  /** Visible button text. Brokers pass "Visit broker". */
  label?: string;
  /** True for an affiliate link. A plain website link is not sponsored. */
  sponsored?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      data-partner={sponsored ? firmName : undefined}
      rel={sponsored ? "noopener sponsored" : "noopener noreferrer"}
      className={`btn ${variant === "primary" ? "btn-primary" : "btn-outline"} ${className}`}
    >
      {label}
      <span className="sr-only"> for {firmName} (opens in a new tab)</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
