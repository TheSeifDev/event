import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { DemoExperience } from "@/components/landing/demo-experience";
import { CtaBand } from "@/components/landing/cta-band";

export const metadata: Metadata = {
  title: "Demo — Tazkara",
  description:
    "Click through a sample organizer dashboard and door scanner. Sample data only — create an event to run the real thing.",
};

export default function DemoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Demo"
        title="Press the buttons. Nothing is real."
        description="A click-through preview of the organizer dashboard and the door scanner, filled with sample data. When you are ready, create an event and the real scanner is yours."
      >
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90"
        >
          Create your event
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHeader>

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <DemoExperience />
          <p className="mt-6 text-sm text-navy/50">
            Sample data for demonstration only — this is not a real event and
            no tickets are issued.
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
