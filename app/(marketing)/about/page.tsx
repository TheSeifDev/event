import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";

export const metadata: Metadata = {
  title: "About — Tazkara",
  description:
    "Tazkara is an events platform built around one guarantee: every ticket scans in once and out once, with the dashboard and the door always in sync.",
};

const PRINCIPLES = [
  {
    title: "The door is the product",
    body: "Registration pages are only as good as the moment a guest reaches the scanner. Every decision starts there and works backwards.",
  },
  {
    title: "Numbers must agree",
    body: "Registrations, check-ins and remaining seats come from the same source, so the organiser, the door team and the CSV never tell different stories.",
  },
  {
    title: "Attendees keep it simple",
    body: "No accounts and no apps for guests — a registration link, an emailed QR ticket and a ticket page that opens anywhere.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Built around the door."
        description="Tazkara is an events platform for organisers who care about what happens once the queue starts moving — registration, tickets and check-in that agree with each other."
      />

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div
                key={principle.title}
                className="rounded-2xl border border-navy/10 bg-white p-7"
              >
                <h2 className="text-lg font-semibold text-navy">
                  {principle.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-6 rounded-3xl border border-navy/10 bg-white p-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy">
                Where we work
              </h2>
              <p className="mt-3 max-w-xl text-navy/60">
                Tazkara is built and run from Cairo, for organisers putting on
                events across Egypt.
              </p>
              {/* TODO(owner): add team members, photos and company details here. */}
            </div>
            <p className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-navy">
              <MapPin className="h-4 w-4 text-brand-red" aria-hidden="true" />
              Cairo, Egypt
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 font-semibold text-white transition hover:bg-navy/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-full border border-navy/15 px-6 font-semibold text-navy transition hover:bg-navy/5"
            >
              Talk to us
            </Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
