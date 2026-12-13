import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Lock,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { PinnedSteps } from "@/components/landing/pinned-steps";
import { CtaBand } from "@/components/landing/cta-band";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { Magnetic } from "@/components/motion/magnetic";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

export const metadata: Metadata = {
  title: "How it works — Tazkara",
  description:
    "From an empty dashboard to a working door in four moves: create the event, share the public link, email QR tickets and scan guests in and out.",
};

const STEPS = [
  {
    icon: "calendar" as const,
    title: "Create the event",
    body: "Set the name, date, venue and capacity from your dashboard. Add ticket types when different guests need their own allocation.",
    points: [
      "Capacity is required — Tazkara enforces it for you",
      "Optional ticket types, each with its own quota",
      "Staff accounts assigned to the event",
    ],
  },
  {
    icon: "share" as const,
    title: "Share the public link",
    body: "Every event gets its own registration page. Attendees sign up with a name and phone number — no Tazkara account needed.",
    points: [
      "Opens in any phone browser",
      "Remaining seats shown live",
      "Sold-out ticket types disabled automatically",
    ],
  },
  {
    icon: "mail" as const,
    title: "Tickets by email",
    body: "Each registration produces a unique QR ticket and emails it to the attendee. Tokens are verified on the server, so a code cannot be improvised.",
    points: [
      "One ticket per attendee",
      "The ticket page opens straight from the email",
      "No shared or forwarded codes",
    ],
  },
  {
    icon: "scan" as const,
    title: "Scan at the door",
    body: "Staff open the scanner and point the camera at a ticket. The result fills the screen — green for accepted, gold for a warning, red for rejected.",
    points: [
      "One scan in, one scan out — never twice",
      "Manual check-in by name or phone",
      "Live check-in stats and CSV export",
    ],
  },
];

const GUARANTEES = [
  {
    icon: Cpu,
    number: "01",
    title: "Atomic door writes",
    body: "Two phones scanning the same ticket at the exact same millisecond will never both succeed — one flips to inside, the second sees a warning.",
  },
  {
    icon: Lock,
    number: "02",
    title: "Signed QR payloads",
    body: "Every ticket token is verified on the server against your event ledger, so forged or improvised codes are rejected on the spot.",
  },
  {
    icon: RefreshCw,
    number: "03",
    title: "Live dashboard sync",
    body: "Door staff, organisers and the CSV export all read from the same source of truth — zero manual reconciliation after the event.",
  },
  {
    icon: Smartphone,
    number: "04",
    title: "Zero-app guest flow",
    body: "Attendees never install an app or create an account. They register in seconds and open their QR ticket straight from email.",
  },
];

const FLOW_ITEMS = [
  "01 Create event",
  "02 Share public link",
  "03 Email QR tickets",
  "04 Scan at the door",
  "05 Live CSV export",
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="From an empty dashboard to a door that moves."
        description="Four moves between creating an event and watching the last guest walk in — each one handled by Tazkara, not by a spreadsheet."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Magnetic>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.45)] transition hover:bg-gold/90"
            >
              Create your event
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
          <Link
            href="/organizers"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            See the organizer tools
          </Link>
        </div>
      </PageHeader>

      <div className="border-y border-white/10 bg-navy py-4 text-white/70">
        <Marquee speed={45}>
          {FLOW_ITEMS.map((item) => (
            <span
              key={item}
              className="mx-6 inline-flex items-center gap-3 font-mono text-xs font-semibold tracking-widest uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {item}
            </span>
          ))}
        </Marquee>
      </div>

      <PinnedSteps steps={STEPS} />

      <section className="relative overflow-hidden bg-navy py-24 text-white md:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-gold uppercase">
              Under the hood
            </p>
            <SplitHeading
              as="h2"
              className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl"
            >
              Built for the rush at the gate
            </SplitHeading>
            <p className="mt-4 text-lg text-white/70">
              Everything between the registration form and the scanner is
              engineered so the line never stalls.
            </p>
          </Reveal>

          <StaggerGrid className="mt-12 grid gap-6 sm:grid-cols-2">
            {GUARANTEES.map((item) => (
              <div key={item.number} data-stagger-item className="h-full">
                <TiltCard
                  maxTilt={4}
                  className="h-full rounded-3xl"
                  glowColor="rgba(234, 179, 8, 0.2)"
                >
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm transition-colors hover:border-gold/30 hover:bg-white/[0.08] sm:p-8">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-sm font-bold text-gold">
                        {item.number}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gold">
                        <item.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mt-8">
                      <h3 className="text-xl font-bold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/70 sm:text-base">
                        {item.body}
                      </p>
                    </div>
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
