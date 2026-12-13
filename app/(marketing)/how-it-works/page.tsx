import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { PinnedSteps } from "@/components/landing/pinned-steps";
import { CtaBand } from "@/components/landing/cta-band";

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

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="From an empty dashboard to a door that moves."
        description="Four moves between creating an event and watching the last guest walk in — each one handled by Tazkara, not by a spreadsheet."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90"
          >
            Create your event
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/organizers"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            See the organizer tools
          </Link>
        </div>
      </PageHeader>

      <PinnedSteps steps={STEPS} />

      <CtaBand />
    </>
  );
}
