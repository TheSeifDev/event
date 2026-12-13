"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  CircleCheckBig,
  CircleX,
  TriangleExclamationPoint,
} from "lucide-react";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";

const STATES = [
  {
    number: "01",
    title: "Checked in",
    body: "A valid ticket flips to inside in one atomic write, and the dashboard counts it straight away.",
    icon: CircleCheckBig,
    theme: "bg-brand-green text-white",
    headline: "Checked in",
    detail: "Layla Hassan",
    meta: "Now: inside",
  },
  {
    number: "02",
    title: "Already inside",
    body: "A second scan of the same ticket is refused, so a screenshot cannot walk a second guest through the door.",
    icon: TriangleExclamationPoint,
    theme: "bg-gold text-navy",
    headline: "Warning",
    detail: "This ticket is already inside.",
    meta: "",
  },
  {
    number: "03",
    title: "Cancelled ticket",
    body: "Cancelled tickets are rejected on the spot, with the reason shown to whoever is holding the phone.",
    icon: CircleX,
    theme: "bg-brand-red text-white",
    headline: "Rejected",
    detail: "This ticket was cancelled.",
    meta: "",
  },
] as const;

/**
 * Three screens are stacked in normal flow, so every state stays readable
 * without JS and on small screens. On wide screens with motion enabled the
 * stack collapses into one phone screen that follows the card in view.
 */
export function DoorMoment() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const stack = stackRef.current;
          const section = sectionRef.current;
          if (!stack || !section) return;

          const screens = gsap.utils.toArray<HTMLElement>(
            stack.querySelectorAll("[data-screen]")
          );
          const cards = gsap.utils.toArray<HTMLElement>(
            section.querySelectorAll("[data-state-card]")
          );
          if (screens.length === 0 || cards.length === 0) return;

          gsap.set(stack, { height: screens[0].offsetHeight });
          gsap.set(screens, {
            position: "absolute",
            inset: 0,
            yPercent: (index) => index * 100,
          });

          let current = 0;
          const show = (next: number) => {
            if (next === current) return;
            current = next;
            gsap.to(screens, {
              yPercent: (index) => (index - next) * 100,
              duration: 0.7,
              ease: "power3.inOut",
              overwrite: true,
            });
          };

          // The screen follows whichever card sits closest to the middle of
          // the viewport, so a jump or a restored scroll position lands on the
          // right state.
          const trigger = ScrollTrigger.create({
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            onUpdate: () => {
              const middle = window.innerHeight / 2;
              let nearest = 0;
              let distance = Number.POSITIVE_INFINITY;
              cards.forEach((card, index) => {
                const rect = card.getBoundingClientRect();
                const offset = Math.abs(rect.top + rect.height / 2 - middle);
                if (offset < distance) {
                  distance = offset;
                  nearest = index;
                }
              });
              show(nearest);
            },
          });

          return () => {
            trigger.kill();
          };
        }
      );
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-12 lg:items-start lg:gap-16 lg:px-8 lg:py-28">
        <div className="lg:col-span-7">
          <p className="text-sm font-semibold tracking-widest text-gold uppercase">
            At the door
          </p>
          <SplitHeading className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Every scan is a decision.
          </SplitHeading>

          <ol className="mt-10 flex flex-col gap-5">
            {STATES.map((state) => {
              const Icon = state.icon;
              return (
                <li
                  key={state.number}
                  data-state-card
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-gold">
                      {state.number}
                    </span>
                    <Icon className="h-5 w-5 text-white/60" aria-hidden="true" />
                    <h3 className="text-xl font-bold sm:text-2xl">
                      {state.title}
                    </h3>
                  </div>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                    {state.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <div className="mx-auto w-full max-w-[320px] rounded-[2.6rem] border-4 border-white/15 bg-navy p-3 shadow-2xl shadow-black/50">
            <div ref={stackRef} className="flex flex-col gap-3">
              {STATES.map((state) => {
                const Icon = state.icon;
                return (
                  <div
                    key={state.number}
                    data-screen
                    className={`flex h-[430px] shrink-0 flex-col items-center justify-center gap-5 rounded-[1.9rem] p-6 text-center ${state.theme}`}
                  >
                    <Icon className="h-20 w-20 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    <p className="text-3xl font-black tracking-wide uppercase">
                      {state.headline}
                    </p>
                    <p className="text-xl font-bold break-words">
                      {state.detail}
                    </p>
                    {state.meta ? (
                      <p className="text-sm font-semibold tracking-widest uppercase">
                        {state.meta}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-4 text-center text-xs font-semibold tracking-widest text-white/40 uppercase">
            Illustrative preview
          </p>
        </div>
      </div>
    </section>
  );
}
