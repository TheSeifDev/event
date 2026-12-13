import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginShowcase } from "@/components/auth/login-showcase";

export const metadata: Metadata = {
  title: "Sign in — Tazkara",
  description:
    "Sign in to manage your events, open the registration link and run the door scanner.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <LoginShowcase>
      <div className="mb-8 flex items-center gap-2 md:hidden">
        <Link href="/" className="flex items-center gap-2 font-bold text-navy">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-gold">
            T
          </span>
          Tazkara
        </Link>
      </div>
      <h1 data-login-anim className="text-2xl font-black tracking-tight text-navy sm:text-3xl">
        Sign in
      </h1>
      <p data-login-anim className="mb-6 mt-2 text-sm text-navy/60">
        Organizers and door staff use the same sign in.
      </p>
      <div data-login-anim>
        <LoginForm />
      </div>
      <p
        data-login-anim
        className="mt-6 flex items-center gap-2 text-xs text-navy/45"
      >
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Attendance data is isolated per organisation.
      </p>
    </LoginShowcase>
  );
}
