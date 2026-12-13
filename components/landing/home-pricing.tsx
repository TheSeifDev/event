"use client";

import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { PricingPlans } from "./pricing-plans";

export function HomePricing() {
  return (
    <section id="pricing" className="bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            Pricing
          </p>
          <SplitHeading
            as="h2"
            className="mt-3 text-3xl font-black tracking-tight text-navy sm:text-4xl lg:text-5xl"
          >
            Plans built for every event
          </SplitHeading>
          <p className="mt-4 text-lg text-navy/60">
            Start free, scale with Pro, or contact us for a tailored
            organization offer.
          </p>
        </Reveal>

        <div className="mt-14">
          <PricingPlans />
        </div>
      </div>
    </section>
  );
}
