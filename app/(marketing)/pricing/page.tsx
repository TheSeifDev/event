import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";

export const metadata: Metadata = {
  title: "Pricing — Tazkara",
  description:
    "Tazkara is free while we launch. Create events, email QR tickets and scan at the door without a card.",
};

// TODO(owner): replace the launch card with final plans before paid billing starts.
const INCLUDED = [
  "Events with enforced capacity",
  "Optional ticket types with their own quotas",
  "Public registration links",
  "QR tickets emailed to attendees",
  "Door scanning with staff accounts",
  "Live check-in stats and CSV export",
];

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Free while we launch."
        description="Create events, email tickets and run the door without a card. When paid plans arrive, they will be published here before anything changes."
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
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl border border-navy/10 bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold tracking-widest text-brand-green uppercase">
                Launch
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-navy">
                Free
              </h2>
              <p className="mt-2 text-navy/60">
                Everything Tazkara does today, while we are in launch.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {INCLUDED.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-medium text-navy/75"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 font-semibold text-white transition hover:bg-navy/90"
              >
                Create your first event
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-2xl border border-navy/10 bg-white p-6">
                <h2 className="text-lg font-semibold text-navy">
                  What happens after launch?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  We will publish plans on this page before asking anyone to
                  pay. No card is required to run an event during launch.
                </p>
              </div>
              <div className="rounded-2xl border border-navy/10 bg-white p-6">
                <h2 className="text-lg font-semibold text-navy">
                  Need something specific?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  Tell us about your event and how your team checks guests in.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex text-sm font-semibold text-brand-red transition hover:text-brand-red/80"
                >
                  Contact the team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
