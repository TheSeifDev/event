"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";

const PAINS = [
  {
    number: "01",
    title: "Oversold rooms",
    body: "Capacity is enforced the moment registration fills, not discovered as extra guests appear at the gate.",
  },
  {
    number: "02",
    title: "Double check-ins",
    body: "One scan in, one scan out — atomic on the server, so side-by-side scanners never count a guest twice.",
  },
  {
    number: "03",
    title: "Spreadsheet doors",
    body: "No printed lists and no manual tally: staff scan tickets and the dashboard updates while the queue moves.",
  },
];

export function Problem() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const bars = listRef.current?.querySelectorAll("[data-highlight]");
        const list = listRef.current;
        if (!bars || bars.length === 0 || !list) return;

        // The underline is painted by CSS, so the heading is complete before
        // JS runs; scrolling only redraws it.
        const tween = gsap.fromTo(
          bars,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            stagger: 0.3,
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: list,
              start: "top 80%",
              end: "bottom 55%",
              scrub: true,
            },
          }
        );
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-12 lg:items-start lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            The problem
          </p>
          <SplitHeading className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-5xl">
            The door is where events go wrong.
          </SplitHeading>
          <p className="mt-4 text-lg text-navy/60">
            A sold-out spreadsheet says one thing; the queue at the gate says
            another. Tazkara is built around the guarantees that matter once the
            doors open.
          </p>
        </div>

        <ol
          ref={listRef}
          className="flex flex-col divide-y divide-navy/10 border-t border-b border-navy/10 lg:col-span-7"
        >
          {PAINS.map((pain, index) => (
            <li key={pain.title}>
              <Reveal delay={index * 0.08} className="py-8 sm:py-10">
                <span className="font-mono text-sm font-bold text-gold">
                  {pain.number}
                </span>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                  <span className="relative inline-block">
                    <span
                      aria-hidden="true"
                      data-highlight
                      className="absolute inset-x-0 bottom-1 h-3 bg-gold/35"
                    />
                    <span className="relative">{pain.title}</span>
                  </span>
                </h3>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-navy/65 sm:text-lg">
                  {pain.body}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
