import type { Metadata } from "next";
import WelcomePassword from "@/components/auth/WelcomePassword";

export const metadata: Metadata = {
  title: "Choose a password",
  robots: { index: false },
};

// Shown straight after someone enters their emailed code for the first
// time (see src/lib/supabase/first-sign-in.ts), and after a "Forgot password?" reset code.
export default function WelcomePasswordPage() {
  return <WelcomePassword />;
}
