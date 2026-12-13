import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheckBig,
  CircleX,
  Search,
  ToggleLeft,
  TriangleExclamationPoint,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";

export const metadata: Metadata = {
  title: "Door scanning — Tazkara",
  description:
    "Scan QR tickets at the door: one scan in, one scan out, atomic on the server. Staff sign in with their own accounts, with manual check-in as a fallback.",
};

const DOOR_CAPABILITIES = [
  {
    icon: Users,
    title: "Staff accounts",
    body: "Each door team member signs in with their own account, assigned to the event by the organiser.",
  },
  {
    icon: ToggleLeft,
    title: "IN and OUT in one toggle",
    body: "Pick the direction once and every following scan uses it. Exit scanning can be switched off for entry-only events.",
  },
  {
    icon: Search,
    title: "Manual fallback",
    body: "Guest without their ticket? Search by name or phone and check them in from the same screen.",
  },
  {
    icon: Zap,
    title: "Fast reset",
    body: "Each result clears itself after three seconds, so the next guest can step up without waiting for a tap.",
  },
];

export default function CheckInPage() {
  return (
    <>
      <PageHeader
        eyebrow="Door scanning"
        title="Scan in, scan out — never twice."
        description="The scanner runs in the browser on any staff phone. Every scan is checked on the server, so two scanners at the same door can never count the same guest twice."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90"
          >
            Create your event
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            See the full flow
          </Link>
        </div>
      </PageHeader>

      <section className="bg-paper py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
              The scanner
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              What the door team sees
            </h2>
            <p className="mt-4 text-lg text-navy/60">
              Big, full-screen results that read across a crowded hall — green
              for accepted, gold for a warning, red for rejected.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <figure className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-lg shadow-navy/5">
              <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
                <span className="text-xs font-semibold tracking-widest text-gold uppercase">
                  Scan · IN
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                  Door A
                </span>
              </div>
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 bg-brand-green p-6 text-center text-navy">
                <CircleCheckBig className="h-16 w-16" strokeWidth={2.5} aria-hidden="true" />
                <p className="text-2xl font-black tracking-wide uppercase">Checked in</p>
                <p className="text-xl font-bold">Layla Hassan</p>
                <span className="rounded-full bg-white px-3 py-0.5 text-sm font-bold text-navy">
                  General
                </span>
                <p className="text-xs font-semibold tracking-widest uppercase">
                  Now: inside
                </p>
              </div>
              <figcaption className="px-5 py-3 text-sm text-navy/50">
                Valid ticket, accepted.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-lg shadow-navy/5">
              <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
                <span className="text-xs font-semibold tracking-widest text-gold uppercase">
                  Scan · IN
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                  Door A
                </span>
              </div>
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 bg-gold p-6 text-center text-navy">
                <TriangleExclamationPoint className="h-16 w-16" strokeWidth={2.5} aria-hidden="true" />
                <p className="text-2xl font-black tracking-wide uppercase">Warning</p>
                <p className="max-w-56 text-lg font-bold">
                  This ticket is already inside.
                </p>
                <p className="text-xs font-semibold tracking-widest uppercase">
                  Staff decide at the door
                </p>
              </div>
              <figcaption className="px-5 py-3 text-sm text-navy/50">
                Repeat scan, flagged — never silently double-counted.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-lg shadow-navy/5">
              <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
                <span className="text-xs font-semibold tracking-widest text-gold uppercase">
                  Scan · IN
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                  Door A
                </span>
              </div>
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 bg-brand-red p-6 text-center text-white">
                <CircleX className="h-16 w-16" strokeWidth={2.5} aria-hidden="true" />
                <p className="text-2xl font-black tracking-wide uppercase">Rejected</p>
                <p className="max-w-56 text-lg font-bold">
                  This ticket is not valid for this event.
                </p>
                <p className="text-xs font-semibold tracking-widest uppercase">
                  Ask for manual check-in
                </p>
              </div>
              <figcaption className="px-5 py-3 text-sm text-navy/50">
                Unknown or cancelled code.
              </figcaption>
            </figure>
          </div>
          <p className="mt-6 text-sm text-navy/50">
            Static examples of the scanner overlay.
          </p>

          <div className="mt-16 grid gap-6 sm:grid-cols-2">
            {DOOR_CAPABILITIES.map((item) => (
              <div
                key={item.title}
                className="flex gap-5 rounded-2xl border border-navy/10 bg-white p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/60">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
