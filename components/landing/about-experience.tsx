"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight, MapPin } from "lucide-react";
import { HeroDots } from "@/components/landing/hero-dots";
import { CountUp } from "@/components/motion/count-up";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";

const THESIS = [
  {
    label: "Door-first engineering",
    title: "The door is the product.",
    body: "Registration pages are only as good as the moment a guest reaches the scanner. Every decision starts at the gate and works backwards — fast camera reads, instant atomic state changes, and clear full-screen feedback for staff.",
  },
  {
    label: "Single source of truth",
    title: "Numbers must agree.",
    body: "Registrations, check-ins, and remaining capacity read from the same ledger. The organiser, the door team, and the CSV export never tell different stories.",
  },
  {
    label: "Guest simplicity",
    title: "Attendees keep it simple.",
    body: "No accounts, no passwords, and no app store downloads. A public registration link, an emailed QR ticket, and a ticket page that opens cleanly in any phone browser.",
  },
];

export function AboutExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        if (!root) return;

        const heroAnim = gsap.from(root.querySelectorAll("[data-about-hero]"), {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        });

        const rows = gsap.utils.toArray<HTMLElement>(
          root.querySelectorAll("[data-about-row]")
        );
        const rowTweens = rows.map((row) =>
          gsap.from(row, {
            y: 28,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: row,
              start: "top 85%",
              once: true,
            },
          })
        );

        return () => {
          heroAnim.kill();
          rowTweens.forEach((t) => t.kill());
        };
      });

      return () => media.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef}>
      <section
        ref={heroRef}
        className="relative -mt-[4.5rem] overflow-hidden bg-navy text-white"
      >
        <HeroDots containerRef={heroRef} />
        <div className="relative mx-auto max-w-6xl px-5 pt-36 pb-16 md:pt-44 md:pb-20 lg:px-8">
          <p
            data-about-hero
            className="text-xs font-semibold tracking-[0.2em] text-gold uppercase"
          >
            About Tazkara
          </p>
          <SplitHeading
            as="h1"
            className="mt-4 max-w-4xl text-4xl leading-[1.02] font-black tracking-tight text-balance sm:text-6xl lg:text-7xl"
          >
            Built around the door.
          </SplitHeading>
          <p
            data-about-hero
            className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl"
          >
            An events platform for organisers who care about what happens once
            the queue starts moving — registration, tickets, and check-in that
            never disagree.
          </p>

          <dl
            data-about-hero
            className="mt-14 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3"
          >
            <div>
              <dt className="text-xs font-medium tracking-wider text-white/45 uppercase">
                Based in
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                Cairo, Egypt
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-white/45 uppercase">
                Core guarantee
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                One scan in, one scan out
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-white/45 uppercase">
                Guest experience
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                Browser-native, zero app required
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <p className="text-xs font-semibold tracking-[0.2em] text-brand-red uppercase">
                  Philosophy
                </p>
                <h2 className="mt-3 text-3xl leading-tight font-bold tracking-tight text-navy sm:text-4xl">
                  Software that holds up when five hundred people arrive at once.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-navy/65">
                  Most event tools stop caring once the form is submitted. We
                  designed Tazkara around the hour the doors open.
                </p>
              </div>
            </div>

            <div className="divide-y divide-navy/10 border-y border-navy/10 lg:col-span-7">
              {THESIS.map((item) => (
                <article key={item.title} data-about-row className="py-9 first:pt-2 lg:first:pt-0">
                  <p className="font-mono text-xs font-semibold tracking-wider text-navy/45 uppercase">
                    {item.label}
                  </p>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-navy/70">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div
            data-about-row
            className="mt-20 grid divide-y divide-navy/10 rounded-2xl border border-navy/10 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="p-8">
              <p className="text-4xl font-black tracking-tight text-navy">
                <CountUp value={1} />
              </p>
              <p className="mt-2 text-sm text-navy/60">
                Unified ledger across registrations, scanners, and CSV export.
              </p>
            </div>
            <div className="p-8">
              <p className="text-4xl font-black tracking-tight text-brand-red">
                0
              </p>
              <p className="mt-2 text-sm text-navy/60">
                Duplicate entries permitted when a screenshot is scanned twice.
              </p>
            </div>
            <div className="p-8">
              <p className="text-4xl font-black tracking-tight text-navy">
                <CountUp value={100} suffix="%" />
              </p>
              <p className="mt-2 text-sm text-navy/60">
                Web-based for attendees and door staff — works on any phone.
              </p>
            </div>
          </div>

          <div
            data-about-row
            className="mt-12 flex flex-col justify-between gap-8 rounded-2xl bg-navy p-8 text-white sm:p-10 lg:flex-row lg:items-center"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Cairo, Egypt · 30.0444° N, 31.2357° E
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Built in Cairo for events across the region.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                Ready to run your next event without spreadsheets or door
                guesswork?
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition hover:bg-gold/90"
              >
                Create your event
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/5"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
