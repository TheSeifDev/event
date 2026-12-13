import { CalendarPlus, MailCheck, ScanLine, Share2 } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const STEPS = [
  {
    icon: CalendarPlus,
    title: "Create the event",
    body: "Set the name, date, venue and capacity from your dashboard in under a minute.",
  },
  {
    icon: Share2,
    title: "Share the registration link",
    body: "Every event gets a public link. Post it anywhere — attendees sign up without creating an account.",
  },
  {
    icon: MailCheck,
    title: "Attendees get a QR ticket",
    body: "Registration confirms instantly and a personal QR ticket lands in their inbox.",
  },
  {
    icon: ScanLine,
    title: "Scan at the door, live",
    body: "Staff scan tickets in and out while check-in numbers update on the dashboard in real time.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Four steps from empty hall to full house
          </h2>
          <p className="mt-4 text-lg text-navy/60">
            One flow for the organiser, the attendee and the door team — no
            spreadsheets, no paper lists, no double check-ins.
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/20 text-navy">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-navy/25">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/60">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
