import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "About — Tazkara",
  description:
    "Tazkara is an events platform built around one guarantee: every ticket scans in once and out once, with the dashboard and the door always in sync.",
};

const PRINCIPLES = [
  {
    number: "01",
    title: "The door is the product",
    body: "Registration pages are only as good as the moment a guest reaches the scanner. Every decision starts there and works backwards.",
  },
  {
    number: "02",
    title: "Numbers must agree",
    body: "Registrations, check-ins and remaining seats come from the same source, so the organiser, the door team and the CSV never tell different stories.",
  },
  {
    number: "03",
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
          <StaggerGrid className="grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} data-stagger-item className="h-full">
                <TiltCard className="h-full rounded-2xl">
                  <div className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-navy/10">
                    <span className="font-mono text-sm font-bold text-brand-red">
                      {principle.number}
                    </span>
                    <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
                      {principle.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-navy/60">
                      {principle.body}
                    </p>
                  </div>
                </TiltCard>
              </div>
            ))}
          </StaggerGrid>

          <Reveal className="mt-14">
            <div className="relative grid gap-6 overflow-hidden rounded-3xl bg-navy p-8 text-white shadow-xl shadow-navy/15 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gold/15 blur-3xl"
              />
              <div className="relative">
                <p className="text-xs font-semibold tracking-widest text-gold uppercase">
                  Origin
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Where we work
                </h2>
                <p className="mt-3 max-w-xl text-white/70">
                  Tazkara is built and run from Cairo, for organisers putting on
                  events across Egypt.
                </p>
                {/* TODO(owner): add team members, photos and company details here. */}
              </div>
              <p className="relative inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                Cairo, Egypt
              </p>
            </div>
          </Reveal>

          <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Magnetic>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 font-semibold text-white shadow-lg shadow-navy/15 transition hover:bg-navy/90"
              >
                Create your event
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Magnetic>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-full border border-navy/15 px-6 font-semibold text-navy transition hover:bg-navy/5"
            >
              Talk to us
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
