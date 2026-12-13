import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { getSession } from "@/server/auth/session";

/**
 * The session comes from a signed cookie, so this is uncached work: it has to
 * sit inside a Suspense boundary for the route to prerender statically.
 */
async function RequireSession({ children }: { children: ReactNode }) {
  // Verifying the token reads the clock, which Cache Components only excludes
  // from the static shell after an explicit io() call.
  await io();
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div lang="ar" dir="rtl" className="min-h-screen bg-paper text-navy">
      <header className="border-b border-white/10 bg-navy text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <CalendarDays className="h-5 w-5 text-gold" />
            <span>Tazkara</span>
            <span className="hidden text-sm font-normal text-white/60 sm:inline">
              لوحة الفعاليات
            </span>
          </Link>
          <nav className="flex items-center gap-3 text-sm sm:gap-4">
            <Link
              href="/dashboard"
              className="hidden text-white/80 hover:text-white sm:inline"
            >
              الفعاليات
            </Link>
            {session.role === "admin" ? (
              <Link
                href="/dashboard/events/new"
                className="rounded-md bg-gold px-3 py-1.5 font-semibold text-navy hover:bg-gold/85"
              >
                فعالية جديدة
              </Link>
            ) : null}
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <RequireSession>{children}</RequireSession>
    </Suspense>
  );
}
