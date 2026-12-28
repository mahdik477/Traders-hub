"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { PRO_NAME } from "@/lib/pro/plan";
import ProTag from "@/components/pro/ProTag";
import { usePro } from "@/components/pro/ProProvider";

// Header account control. Renders nothing when accounts are switched off,
// a "Sign up" link when signed out (that page links on to /sign-in), and a small initial-letter button with
// a menu when signed in (solid gold with a Pro tag on a Pro plan). The initial comes from the email — we never show a
// Google name or photo.
export default function ProfileMenu() {
  const { status, user, signOut } = useAuth();
  const { pro, open: proOpen } = usePro();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the menu after navigating.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  if (status === "disabled") return null;

  if (status === "loading") {
    return <span aria-hidden="true" className="skeleton hidden h-11 w-20 rounded-full sm:block" />;
  }

  if (status === "signed-out" || !user) {
    // One button only: /sign-in and /sign-up link to each other. From either
    // of those pages, keep the ?next= they were opened with instead of
    // sending people back to the form they're already on.
    const onAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
    const next = pathname && !onAuthPage ? `?next=${encodeURIComponent(pathname)}` : "";
    return (
      <Link
        href={`/sign-up${next}`}
        onClick={
          onAuthPage
            ? (e) => {
                // Leave Ctrl/⌘/Shift-click and middle-click alone (open in a new tab).
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                const wanted = new URLSearchParams(window.location.search).get("next");
                if (!wanted) return;
                e.preventDefault();
                router.push(`/sign-up?next=${encodeURIComponent(wanted)}`);
              }
            : undefined
        }
        className="btn btn-outline h-11 min-h-0 px-3.5 text-sm"
      >
        Sign up
      </Link>
    );
  }

  const initial = (user.email ?? "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${user.email ?? "your account"}${pro ? " (Pro)" : ""}`}
        onClick={() => setOpen((o) => !o)}
        className={
          pro
            ? "avatar-gold avatar-pro size-11 text-base"
            : "flex size-11 items-center justify-center rounded-full border border-accent/50 bg-accent/12 text-sm font-bold text-accent transition-colors hover:border-accent"
        }
      >
        {initial}
        {pro && <ProTag onAvatar />}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className="profile-menu absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-border-strong bg-surface p-1.5 shadow-glow"
        >
          <p className="truncate px-3 py-2 text-xs text-muted" title={user.email ?? undefined}>
            {user.email}
          </p>
          <Link role="menuitem" href="/my-hub" className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-foreground hover:bg-surface-2">
            My Hub
            {pro && <ProTag className="ml-auto" />}
          </Link>
          {!pro && (
            <Link role="menuitem" href="/pro" className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-accent hover:bg-surface-2">
              {proOpen ? "Get Pro" : PRO_NAME}
            </Link>
          )}
          <Link role="menuitem" href="/privacy" className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:bg-surface-2 hover:text-foreground">
            Privacy &amp; your data
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-muted hover:bg-surface-2 hover:text-foreground"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
