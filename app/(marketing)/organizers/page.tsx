import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { Features } from "@/components/landing/features";
import { CtaBand } from "@/components/landing/cta-band";
import { OrganizerDashboardPreview } from "@/components/landing/organizer-dashboard-preview";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

export const metadata: Metadata = {
  title: "For organizers — Tazkara",
  description:
    "Create events, share one registration link and watch registrations, check-ins and remaining seats update live — with the attendee list one CSV away.",
};

export default function OrganizersPage() {
  return (
    <>
      <PageHeader
        eyebrow="For organizers"
        title="Every number that matters, live."
        description="Create an event, share one public link and watch registrations, check-ins and remaining capacity update while the room fills up."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Magnetic>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.4)] transition hover:bg-gold/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
          <Link
            href="/pricing"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            See pricing
          </Link>
        </div>
      </PageHeader>

      <section className="bg-paper py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
              Event day
            </p>
            <SplitHeading
              as="h2"
              className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl"
            >
              The dashboard your door team trusts
            </SplitHeading>
            <p className="mt-4 text-lg text-navy/60">
              One screen for registrations, check-ins and what is left — the
              same numbers your staff see while scanning.
            </p>
          </Reveal>

          <OrganizerDashboardPreview />
        </div>
      </section>

      <Features />

      <CtaBand />
    </>
  );
}
