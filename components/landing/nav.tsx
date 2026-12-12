import Link from "next/link";
import { Ticket } from "lucide-react";

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-lg">Tazkara</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm font-medium text-white/75 md:flex"
        >
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
        </nav>

        <Link
          href="/login"
          className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy transition hover:bg-gold/90"
        >
          Sign in
        </Link>
      </div>
    </header>
  );
}
