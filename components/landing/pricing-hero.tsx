"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";
import { HeroDots } from "./hero-dots";
import { PricingPlans } from "./pricing-plans";

export function PricingHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = sectionRef.current;
        if (!section) return;

        const entrance = gsap.from(
          section.querySelectorAll("[data-pricing-header]"),
          {
            y: 22,
            opacity: 0,
            duration: 0.75,
            stagger: 0.09,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          }
        );

        return () => entrance.kill();
      });

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mt-[4.5rem] overflow-hidden bg-navy text-white"
    >
      <HeroDots containerRef={sectionRef} />
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 pt-32 pb-20 md:pt-40 md:pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p
            data-pricing-header
            className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-3.5 py-1 text-xs font-semibold tracking-widest text-gold uppercase"
          >
            Pricing
          </p>
          <SplitHeading
            as="h1"
            className="mt-5 text-4xl leading-[1.04] font-black tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            Simple plans for every <span className="text-gold">door</span>.
          </SplitHeading>
          <p
            data-pricing-header
            className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl"
          >
            Start free for your first meetup, upgrade to Pro for full-capacity
            events, or contact us for a custom organization offer.
          </p>
        </div>

        <div className="mt-14">
          <PricingPlans darkSurface />
        </div>
      </div>
    </section>
  );
}
