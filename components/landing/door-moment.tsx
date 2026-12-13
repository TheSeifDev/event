"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  CircleCheckBig,
  CircleX,
  TriangleExclamationPoint,
} from "lucide-react";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";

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
 * The three result screens are a plain stacked column by default, so every
 * state stays readable without JS, on small screens and with reduced motion.
 * On wide screens with motion enabled the section pins and each result card
 * slides up over the previous one as the user scrolls.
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
          const section = sectionRef.current;
          const stack = stackRef.current;
          if (!section || !stack) return;

          const screens = gsap.utils.toArray<HTMLElement>(
            stack.querySelectorAll("[data-screen]")
          );
          const cards = gsap.utils.toArray<HTMLElement>(
            section.querySelectorAll("[data-state-card]")
          );
          if (screens.length < 2 || cards.length === 0) return;

          gsap.set(section, {
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
          });

          gsap.set(stack, {
            display: "block",
            position: "relative",
            height: 360,
            overflow: "hidden",
            borderRadius: "1.5rem",
          });

          screens.forEach((screen, index) => {
            gsap.set(screen, {
              position: "absolute",
              inset: 0,
              zIndex: index + 1,
              yPercent: index === 0 ? 0 : 108,
              scale: 1,
              opacity: 1,
              transformOrigin: "center top",
            });
          });

          cards.forEach((card, index) => {
            gsap.set(card, {
              opacity: index === 0 ? 1 : 0.45,
              borderColor:
                index === 0
                  ? "rgba(234, 179, 8, 0.45)"
                  : "rgba(255, 255, 255, 0.1)",
              backgroundColor:
                index === 0
                  ? "rgba(255, 255, 255, 0.08)"
                  : "rgba(255, 255, 255, 0.05)",
            });
          });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${window.innerHeight * (screens.length - 1)}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          screens.forEach((screen, index) => {
            if (index === 0) return;
            const prevScreen = screens[index - 1];
            const prevCard = cards[index - 1];
            const nextCard = cards[index];
            const stepStart = index - 1;

            timeline
              .to(
                prevScreen,
                {
                  scale: 0.94,
                  opacity: 0.55,
                  duration: 1,
                  ease: "power1.inOut",
                },
                stepStart
              )
              .to(
                screen,
                {
                  yPercent: 0,
                  duration: 1,
                  ease: "power1.inOut",
                },
                stepStart
              );

            if (prevCard) {
              timeline.to(
                prevCard,
                {
                  opacity: 0.45,
                  borderColor: "rgba(255, 255, 255, 0.1)",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  duration: 0.6,
                  ease: "power1.inOut",
                },
                stepStart + 0.15
              );
            }

            if (nextCard) {
              timeline.to(
                nextCard,
                {
                  opacity: 1,
                  borderColor: "rgba(234, 179, 8, 0.45)",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  duration: 0.6,
                  ease: "power1.inOut",
                },
                stepStart + 0.15
              );
            }
          });
        }
      );
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-navy text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-8 lg:py-24">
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

        <div className="lg:col-span-5">
          <div className="mx-auto w-full">
            <div ref={stackRef} className="flex flex-col gap-4">
              {STATES.map((state) => {
                const Icon = state.icon;
                return (
                  <div
                    key={state.number}
                    data-screen
                    className={`flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-3xl p-6 text-center ${state.theme}`}
                  >
                    <Icon className="h-16 w-16 shrink-0" strokeWidth={2.5} aria-hidden="true" />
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
