import type { ReactNode } from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-navy/5 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight text-navy"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-gold">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg">Tazkara</span>
          </Link>
          <span className="text-xs font-medium tracking-wide text-navy/40">
            One scan in, one scan out.
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 py-10 sm:py-14">{children}</main>

      <footer className="border-t border-navy/5 bg-white/60">
        <div className="mx-auto max-w-3xl px-4 py-6 text-center text-xs text-navy/40">
          © 2026 Tazkara. Ticket links are personal — please do not share them.
        </div>
      </footer>
    </div>
  );
}
