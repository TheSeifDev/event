"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Clock, Mail, MapPin } from "lucide-react";
import { HeroDots } from "@/components/landing/hero-dots";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";

export function ContactExperience({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        if (!root) return;

        const heroAnim = gsap.from(root.querySelectorAll("[data-contact-hero]"), {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        });

        const bodyAnim = gsap.from(root.querySelectorAll("[data-contact-body]"), {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          delay: 0.18,
          ease: "power3.out",
          clearProps: "transform",
        });

        return () => {
          heroAnim.kill();
          bodyAnim.kill();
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
            data-contact-hero
            className="text-xs font-semibold tracking-[0.2em] text-gold uppercase"
          >
            Contact
          </p>
          <SplitHeading
            as="h1"
            className="mt-4 max-w-3xl text-4xl leading-[1.03] font-black tracking-tight text-balance sm:text-6xl"
          >
            Tell us what you are planning.
          </SplitHeading>
          <p
            data-contact-hero
            className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75"
          >
            Questions about capacity, multi-gate scanning, or running Tazkara
            for your organisation — send a note and our team will reply by email.
          </p>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <aside
            data-contact-body
            className="flex flex-col justify-between gap-10 lg:col-span-5"
          >
            <div className="divide-y divide-navy/10 border-y border-navy/10">
              <div className="flex items-start gap-3.5 py-6">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-navy/45"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-navy">Response time</h2>
                  <p className="mt-1 text-sm leading-relaxed text-navy/65">
                    We read every message and reply directly by email, usually
                    within one business day.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-6">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-navy/45"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-navy">
                    What to include
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-navy/65">
                    Share your event name, expected attendance, date, and how
                    many doors or scanners your team plans to run.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-6">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-navy/45"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-navy">Where we are</h2>
                  <p className="mt-1 text-sm leading-relaxed text-navy/65">
                    Cairo, Egypt — supporting organizers and venues across the
                    country.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="text-sm font-bold text-navy">
                Already registered for an event?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-navy/65">
                Attendees do not need a Tazkara account. Your QR ticket is in
                the confirmation email you received after registering.
              </p>
              <Link
                href="/how-it-works"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red transition hover:text-brand-red/80"
              >
                See how registration works
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div
            data-contact-body
            className="rounded-2xl border border-navy/10 bg-white p-6 shadow-sm sm:p-9 lg:col-span-7"
          >
            <div className="mb-6 border-b border-navy/10 pb-5">
              <h2 className="text-xl font-bold tracking-tight text-navy">
                Send a message
              </h2>
              <p className="mt-1 text-sm text-navy/60">
                Fill in your details below and we will get back to you.
              </p>
            </div>
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}
