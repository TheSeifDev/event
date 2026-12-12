import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — Tazkara",
  description:
    "Sign in to manage your events, open the registration link and run the door scanner.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy font-bold text-gold">
            T
          </span>
          <span className="text-xl font-bold text-navy">Tazkara</span>
        </Link>

        <div className="rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-navy">Sign in</h1>
          <p className="mb-6 mt-2 text-sm text-navy/60">
            Organizers and door staff use the same sign in.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
