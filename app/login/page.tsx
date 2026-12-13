import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Users } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — Tazkara",
  description:
    "Sign in to manage your events, open the registration link and run the door scanner.",
  robots: { index: false },
};

const POINTS = [
  {
    icon: ShieldCheck,
    title: "One scan in, one scan out",
    body: "Concurrent scanners can never double-count a guest.",
  },
  {
    icon: Users,
    title: "Team doors, separate accounts",
    body: "Assign staff per event — they only see what you give them.",
  },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-4xl">
        <div className="grid overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-xl shadow-navy/10 md:grid-cols-[0.9fr_1fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy p-8 text-white md:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gold/15 blur-3xl"
            />
            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-2 font-bold">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-navy">
                  T
                </span>
                Tazkara
              </Link>
              <h2 className="mt-10 text-3xl leading-tight font-extrabold tracking-tight">
                The door is the moment that matters.
              </h2>
              <ul className="mt-8 flex flex-col gap-5">
                {POINTS.map((point) => (
                  <li key={point.title} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold">
                      <point.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{point.title}</span>
                      <span className="mt-1 block text-sm text-white/60">{point.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/"
              className="relative inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to the website
            </Link>
          </aside>

          <div className="p-7 sm:p-10">
            <div className="mb-8 flex items-center gap-2 md:hidden">
              <Link href="/" className="flex items-center gap-2 font-bold text-navy">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-gold">
                  T
                </span>
                Tazkara
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-navy">Sign in</h1>
            <p className="mb-6 mt-2 text-sm text-navy/60">
              Organizers and door staff use the same sign in.
            </p>
            <LoginForm />
            <p className="mt-6 flex items-center gap-2 text-xs text-navy/40">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Attendance data is isolated per organisation.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
