import Link from "next/link";
import { Ticket } from "lucide-react";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/organizers", label: "For organizers" },
      { href: "/check-in", label: "Door scanning" },
      { href: "/events", label: "Events" },
      { href: "/demo", label: "Demo" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/pricing", label: "Pricing" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Access",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/login", label: "Create your event" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy text-white/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2 font-semibold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gold text-navy">
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            Tazkara
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">
            Event registration, QR tickets and door scanning for organizers who
            cannot afford a queue at the gate.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold tracking-wide text-white uppercase">
              {column.title}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© 2026 Tazkara. Built in Cairo.</p>
          <p>One scan in, one scan out — never twice.</p>
        </div>
      </div>
    </footer>
  );
}
