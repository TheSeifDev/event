"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { CalendarPlus, Check, MailCheck, ScanLine, Share2 } from "lucide-react";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";

const ICONS = {
  calendar: CalendarPlus,
  share: Share2,
  mail: MailCheck,
  scan: ScanLine,
} as const;

export type StepIcon = keyof typeof ICONS;

export interface PinnedStep {
  icon: StepIcon;
  title: string;
  body: string;
  points: string[];
}

/**
 * The four steps are always rendered in normal flow, so they stay readable
 * without JS. On wide screens with motion enabled the section pins itself and
 * the track scrubs upward; everywhere else it remains a plain stack.
 */
export function PinnedSteps({ steps }: { steps: PinnedStep[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const section = sectionRef.current;
          const track = trackRef.current;
          if (!section || !track) return;

          const previousHeight = section.style.height;
          const previousOverflow = section.style.overflow;
          section.style.height = "100vh";
          section.style.overflow = "hidden";

          const distance = () =>
            Math.max(0, track.offsetTop + track.scrollHeight - section.clientHeight);

          const tween = gsap.to(track, { y: () => -distance(), ease: "none" });
          const trigger = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            animation: tween,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          });

          return () => {
            trigger.kill();
            tween.kill();
            section.style.height = previousHeight;
            section.style.overflow = previousOverflow;
          };
        }
      );
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative bg-paper">
      <div className="mx-auto max-w-6xl px-5 pt-16 lg:px-8">
        <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
          The flow
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          One event, four moves
        </h2>
      </div>

      <ol
        ref={trackRef}
        className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 lg:px-8"
      >
        {steps.map((step, index) => {
          const Icon = ICONS[step.icon];
          return (
            <li
            key={step.title}
            className="flex min-h-0 flex-col justify-center rounded-3xl border border-navy/10 bg-white p-8 shadow-sm lg:min-h-[58vh] lg:p-12 motion-reduce:lg:min-h-0"
          >
            <div className="flex items-start justify-between gap-6">
              <span className="text-5xl font-black tracking-tight text-gold lg:text-6xl">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-gold">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-8 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              {step.title}
            </h3>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-navy/60">
              {step.body}
            </p>
            <ul className="mt-6 flex flex-col gap-2.5">
              {step.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm font-medium text-navy/75"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </li>
          );
        })}
      </ol>
    </section>
  );
}
