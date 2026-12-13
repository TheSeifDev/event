"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, Ticket, X } from "lucide-react";

const LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/organizers", label: "For organizers" },
  { href: "/events", label: "Events" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])'
    );
    focusable?.[0]?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [close, open]);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full bg-navy px-4 text-white shadow-lg shadow-navy/20 sm:px-5">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-lg">Tazkara</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm font-medium text-white/75 lg:flex"
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="text-sm font-semibold text-white/80 transition hover:text-white"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy transition hover:bg-gold/90"
          >
            Create your event
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-full text-white md:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[80] flex flex-col bg-navy px-6 py-6 text-white md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-navy">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              Tazkara
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile"
            className="mt-10 flex flex-1 flex-col gap-2 text-2xl font-semibold"
          >
            {LINKS.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                style={{ transitionDelay: `${index * 40}ms` }}
                className="motion-safe:animate-[menu-item-in_320ms_ease-out_both] rounded-xl px-3 py-3 transition-colors hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/demo"
              onClick={close}
              style={{ transitionDelay: `${LINKS.length * 40}ms` }}
              className="motion-safe:animate-[menu-item-in_320ms_ease-out_both] rounded-xl px-3 py-3 text-base font-medium text-gold"
            >
              Try the demo
            </Link>
          </nav>

          <div className="motion-safe:animate-[menu-item-in_320ms_ease-out_both] grid gap-3">
            <Link
              href="/login"
              onClick={close}
              className="rounded-full bg-gold px-5 py-3 text-center font-semibold text-navy"
            >
              Create your event
            </Link>
            <Link
              href="/login"
              onClick={close}
              className="rounded-full border border-white/25 px-5 py-3 text-center font-semibold"
            >
              Sign in
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
