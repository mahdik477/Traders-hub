import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function MemeCommunitySafety({ className = "" }: { className?: string }) {
  return (
    <section
      aria-labelledby="meme-community-safety-heading"
      className={`rounded-lg border border-border bg-surface p-4 sm:p-6 ${className}`}
    >
      <div className="flex gap-3">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <div>
          <h2 id="meme-community-safety-heading" className="text-sm font-semibold text-foreground">
            Before you join a chat
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            These communities are not checked for accuracy. Never share a seed phrase or a private key with
            anyone in a chat. An admin will not message you first. Most new meme coins lose most of their
            value. Paid promotions are common. This is a directory, not advice.{" "}
            <Link
              href="/disclaimer"
              className="font-medium text-foreground underline decoration-border-strong underline-offset-2 hover:text-accent"
            >
              Read the full disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
