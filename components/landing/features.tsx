import { BarChart3, Building2, ShieldCheck, Users } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const FEATURES = [
  {
    icon: Building2,
    title: "Multi-tenant organisations",
    body: "Every organiser gets an isolated workspace with its own events, staff assignments and attendee data.",
  },
  {
    icon: ShieldCheck,
    title: "Atomic door scanning",
    body: "Each ticket is checked in exactly once. Concurrent scanners at the same door can never double-count a guest.",
  },
  {
    icon: Users,
    title: "Capacity enforcement",
    body: "Registration closes the moment an event fills up, so you never oversell a seat or turn guests away at the gate.",
  },
  {
    icon: BarChart3,
    title: "Live stats and CSV export",
    body: "Watch registrations and door numbers update in real time, then export the full attendee list to CSV in one click.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-16 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            Features
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Built for the moments that matter
          </h2>
          <p className="mt-4 text-lg text-navy/60">
            The guarantees your door team and your finance team both care
            about, baked into the platform.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.08}>
              <div className="flex h-full gap-5 rounded-2xl border border-navy/10 bg-paper p-7">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
                  <feature.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-navy">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/60">
                    {feature.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
