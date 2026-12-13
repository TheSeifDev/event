import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { CountUp } from "@/components/motion/count-up";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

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
    featured: true,
  },
  {
    number: "02",
    title: "Numbers must agree",
    body: "Registrations, check-ins and remaining seats come from the same source, so the organiser, the door team and the CSV never tell different stories.",
    featured: false,
  },
  {
    number: "03",
    title: "Attendees keep it simple",
    body: "No accounts and no apps for guests — a registration link, an emailed QR ticket and a ticket page that opens anywhere.",
    featured: false,
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Built around the door."
        description="Tazkara is an events platform for organisers who care about what happens once the queue starts moving — registration, tickets and check-in that agree with each other."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Magnetic>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.45)] transition hover:bg-gold/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            Talk to us
          </Link>
        </div>
      </PageHeader>

      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
              Manifesto
            </p>
            <SplitHeading
              as="h2"
              className="mt-3 text-3xl font-black tracking-tight text-navy sm:text-4xl"
            >
              Three rules we never bend
            </SplitHeading>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-2">
            {PRINCIPLES.map((principle) =>
              principle.featured ? (
                <div
                  key={principle.number}
                  data-stagger-item
                  className="md:col-span-2"
                >
                  <TiltCard
                    maxTilt={3}
                    className="rounded-3xl"
                    glowColor="rgba(234, 179, 8, 0.2)"
                  >
                    <div className="relative overflow-hidden rounded-3xl bg-navy p-8 text-white shadow-xl shadow-navy/15 sm:p-12">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
                      />
                      <span className="relative font-mono text-sm font-bold text-gold">
                        {principle.number}
                      </span>
                      <h3 className="relative mt-4 max-w-xl text-2xl font-black tracking-tight sm:text-3xl">
                        {principle.title}
                      </h3>
                      <p className="relative mt-3 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                        {principle.body}
                      </p>
                    </div>
                  </TiltCard>
                </div>
              ) : (
                <div key={principle.number} data-stagger-item className="h-full">
                  <TiltCard className="h-full rounded-3xl">
                    <div className="flex h-full flex-col justify-between rounded-3xl border border-navy/10 bg-white p-8 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-navy/10">
                      <div>
                        <span className="font-mono text-sm font-bold text-brand-red">
                          {principle.number}
                        </span>
                        <h3 className="mt-4 text-xl font-bold tracking-tight text-navy sm:text-2xl">
                          {principle.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-navy/65 sm:text-base">
                          {principle.body}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              )
            )}
          </StaggerGrid>

          <StaggerGrid className="mt-10 grid gap-6 rounded-3xl border border-navy/10 bg-white p-8 shadow-sm sm:grid-cols-3 sm:p-10">
            <div data-stagger-item>
              <p className="text-4xl font-black tracking-tight text-navy sm:text-5xl">
                <CountUp value={1} />
              </p>
              <p className="mt-2 text-sm font-medium text-navy/60">
                Single source of truth shared by organisers, scanners and CSV
                exports.
              </p>
            </div>
            <div data-stagger-item>
              <p className="text-4xl font-black tracking-tight text-brand-red sm:text-5xl">
                0
              </p>
              <p className="mt-2 text-sm font-medium text-navy/60">
                Duplicate entries allowed when a screenshot is scanned twice.
              </p>
            </div>
            <div data-stagger-item>
              <p className="text-4xl font-black tracking-tight text-navy sm:text-5xl">
                <CountUp value={100} suffix="%" />
              </p>
              <p className="mt-2 text-sm font-medium text-navy/60">
                Browser-based for guests and door staff — no app store
                downloads.
              </p>
            </div>
          </StaggerGrid>

          <Reveal className="mt-10">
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
        </div>
      </section>

      <CtaBand />
    </>
  );
}
