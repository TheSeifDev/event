import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";

const FACTS = [
  {
    value: 64,
    suffix: "",
    label: "characters in every ticket token",
    note: "One unguessable token per attendee, revoked the moment it is cancelled.",
  },
  {
    value: 1,
    suffix: "",
    label: "scan in, one scan out",
    note: "Atomic on the server, so side-by-side scanners can never count a guest twice.",
  },
  {
    value: 5,
    suffix: "s",
    label: "between live stat refreshes",
    note: "The dashboard and the door keep reading the same numbers.",
  },
  {
    value: 0,
    suffix: "",
    label: "accounts an attendee needs",
    note: "Registration is a public link, not a signup wall.",
  },
];

export function Facts() {
  return (
    <section className="border-b border-navy/10 bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            By the numbers
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            What the door can count on
          </h2>
        </Reveal>

        <dl className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {FACTS.map((fact, index) => (
            <Reveal key={fact.label} delay={index * 0.08}>
              <div className="border-t-2 border-navy pt-5">
                <dd className="text-[clamp(3.25rem,6vw,5.5rem)] leading-none font-black tracking-tight text-navy tabular-nums">
                  <CountUp value={fact.value} suffix={fact.suffix} inView />
                </dd>
                <dt className="mt-3 text-base font-bold text-navy">
                  {fact.label}
                </dt>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  {fact.note}
                </p>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
