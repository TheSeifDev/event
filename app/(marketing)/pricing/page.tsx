import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { Magnetic } from "@/components/motion/magnetic";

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
        <Magnetic>
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.4)] transition hover:bg-gold/90"
          >
            Create your event
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Magnetic>
      </PageHeader>

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <StaggerGrid className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div data-stagger-item>
              <TiltCard
                maxTilt={3.5}
                className="h-full rounded-3xl"
                glowColor="rgba(234, 179, 8, 0.18)"
              >
                <div className="relative h-full overflow-hidden rounded-3xl border border-navy/10 bg-white p-8 shadow-xl shadow-navy/10 sm:p-10">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gold/15 blur-3xl"
                  />
                  <div className="relative flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/15 px-3 py-1 text-xs font-bold tracking-widest text-brand-green uppercase">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Launch
                    </span>
                    <span className="text-xs font-semibold text-navy/45">
                      No card required
                    </span>
                  </div>
                  <h2 className="relative mt-4 text-4xl font-black tracking-tight text-navy sm:text-5xl">
                    Free
                  </h2>
                  <p className="relative mt-2 text-navy/60">
                    Everything Tazkara does today, while we are in launch.
                  </p>
                  <ul className="relative mt-7 grid gap-3.5 sm:grid-cols-2">
                    {INCLUDED.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm font-medium text-navy/80"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                          <Check
                            className="h-3 w-3"
                            strokeWidth={3}
                            aria-hidden="true"
                          />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-8 inline-block">
                    <Magnetic>
                      <Link
                        href="/login"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-7 font-semibold text-white shadow-lg shadow-navy/20 transition hover:bg-navy/90"
                      >
                        Create your first event
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Magnetic>
                  </div>
                </div>
              </TiltCard>
            </div>

            <div className="flex flex-col gap-5">
              <div data-stagger-item>
                <TiltCard maxTilt={4} className="rounded-2xl">
                  <div className="rounded-2xl border border-navy/10 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg hover:shadow-navy/10">
                    <p className="font-mono text-xs font-bold text-brand-red">
                      01
                    </p>
                    <h2 className="mt-2 text-lg font-bold text-navy">
                      What happens after launch?
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-navy/60">
                      We will publish plans on this page before asking anyone to
                      pay. No card is required to run an event during launch.
                    </p>
                  </div>
                </TiltCard>
              </div>
              <div data-stagger-item>
                <TiltCard
                  maxTilt={4}
                  className="rounded-2xl"
                  glowColor="rgba(234, 179, 8, 0.22)"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-navy/10 bg-navy p-7 text-white shadow-lg shadow-navy/15">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-12 h-36 w-36 rounded-full bg-gold/15 blur-2xl"
                    />
                    <p className="relative font-mono text-xs font-bold text-gold">
                      02
                    </p>
                    <h2 className="relative mt-2 text-lg font-bold">
                      Need something specific?
                    </h2>
                    <p className="relative mt-2 text-sm leading-relaxed text-white/70">
                      Tell us about your event and how your team checks guests
                      in.
                    </p>
                    <Link
                      href="/contact"
                      className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition hover:text-gold/80"
                    >
                      Contact the team
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </TiltCard>
              </div>
            </div>
          </StaggerGrid>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
