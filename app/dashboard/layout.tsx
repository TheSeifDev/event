import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarDays } from "lucide-react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F7F7FB] text-[#14163A]">
      <header className="border-b border-white/10 bg-[#14163A] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <CalendarDays className="h-5 w-5 text-[#E8B23A]" />
            <span>Events Dashboard</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-white/80 hover:text-white">
              الفعاليات
            </Link>
            <Link
              href="/dashboard/events/new"
              className="rounded-md bg-[#E8B23A] px-3 py-1.5 font-semibold text-[#14163A] hover:bg-[#f2be4d]"
            >
              فعالية جديدة
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
