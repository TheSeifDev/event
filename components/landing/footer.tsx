import Link from "next/link";
import { Ticket } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy text-white/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 text-sm sm:flex-row lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gold text-navy">
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          Tazkara
        </div>

        <nav aria-label="Footer" className="flex items-center gap-6">
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <Link href="/login" className="transition hover:text-white">
            Sign in
          </Link>
        </nav>

        <p>© 2026 Tazkara. Built in Cairo.</p>
      </div>
    </footer>
  );
}
