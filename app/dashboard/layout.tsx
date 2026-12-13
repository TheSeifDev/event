import { redirect } from "next/navigation";
import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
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

  return <DashboardShell role={session.role}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F9]" />}>
      <RequireSession>{children}</RequireSession>
    </Suspense>
  );
}
