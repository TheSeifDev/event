import Link from "next/link";
import { ArrowDown, ArrowRight, ShieldCheck } from "lucide-react";
import { SplitHeading } from "@/components/motion/split-heading";
import { HeroTicket } from "./hero-ticket";

const RAIL = [
  { step: "01", label: "Registration" },
  { step: "02", label: "QR ticket" },
  { step: "03", label: "The door" },
];

export function Hero() {
  return (
    <section className="relative overflow-clip bg-navy text-white">
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -left-24 h-[26rem] w-[26rem] rounded-full bg-brand-red/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-16 lg:min-h-[150vh] lg:grid-cols-12 lg:items-start lg:gap-10 lg:px-8 lg:pt-20 lg:pb-0">
        <div className="lg:col-span-7 lg:pt-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-3 py-1 text-xs font-semibold text-gold">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tickets that scan exactly once
          </p>

          <SplitHeading
            as="h1"
            className="mt-6 text-[clamp(2.4rem,6.2vw,5.2rem)] leading-[0.98] font-black tracking-tight"
          >
            Run events that start on time and{" "}
            <span className="text-gold">never oversell</span>.
          </SplitHeading>

          <p className="mt-6 max-w-md text-lg text-white/75">
            Tazkara gives every organiser a public registration link, emails
            each attendee a QR ticket, and keeps the door and the dashboard in
            perfect sync.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
            >
              See how it works
            </a>
          </div>

          <p className="mt-6 text-sm text-white/55">
            Capacity enforced · Atomic door scanning · Live stats with CSV
            export
          </p>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24 lg:pt-12">
          <HeroTicket />
        </div>
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-5 lg:px-8">
        <ol className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
          {RAIL.map((item) => (
            <li key={item.step} className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-gold">
                {item.step}
              </span>
              <span className="font-medium text-white/70">{item.label}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-white/50 uppercase">
          Scroll to tear the ticket
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
