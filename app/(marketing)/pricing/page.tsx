import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PricingHero } from "@/components/landing/pricing-hero";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";

export const metadata: Metadata = {
  title: "Pricing — Tazkara",
  description:
    "Two clear plans — Starter and Pro — plus custom Enterprise offers tailored to your event and door team.",
};

const FAQ = [
  {
    number: "01",
    question: "Can I start without a credit card?",
    answer:
      "Yes. Starter is free forever — create your event, share the public link, and scan QR tickets at the door right away.",
  },
  {
    number: "02",
    question: "How does the custom offer work?",
    answer:
      "If you run festivals, university events, or multi-gate venues, reach out on the contact page and we will put together a tailored offer.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PricingHero />

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <StaggerGrid className="grid gap-6 md:grid-cols-2">
            {FAQ.map((item) => (
              <div key={item.number} data-stagger-item className="h-full">
                <TiltCard maxTilt={4} className="h-full rounded-2xl">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-navy/10 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg hover:shadow-navy/10">
                    <div>
                      <p className="font-mono text-xs font-bold text-brand-red">
                        {item.number}
                      </p>
                      <h2 className="mt-2 text-lg font-bold text-navy">
                        {item.question}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-navy/60">
                        {item.answer}
                      </p>
                    </div>
                    {item.number === "02" ? (
                      <Link
                        href="/contact"
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red transition hover:text-brand-red/80"
                      >
                        Request a custom offer
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </TiltCard>
              </div>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
