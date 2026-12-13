import { FileSpreadsheet, ScanLine, TriangleAlert } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

const PAINS = [
  {
    icon: TriangleAlert,
    title: "Oversold rooms",
    body: "Capacity is enforced the moment registration fills, not discovered as extra guests appear at the gate.",
  },
  {
    icon: ScanLine,
    title: "Double check-ins",
    body: "One scan in, one scan out — atomic on the server, so side-by-side scanners never count a guest twice.",
  },
  {
    icon: FileSpreadsheet,
    title: "Spreadsheet doors",
    body: "No printed lists and no manual tally: staff scan tickets and the dashboard updates while the queue moves.",
  },
];

export function Problem() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
            The problem
          </p>
        </Reveal>
        <SplitHeading className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          The door is where events go wrong.
        </SplitHeading>
        <Reveal delay={0.08} className="max-w-2xl">
          <p className="mt-4 text-lg text-navy/60">
            A sold-out spreadsheet says one thing; the queue at the gate says
            another. Tazkara is built around the guarantees that matter once
            the doors open.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {PAINS.map((pain, index) => (
            <Reveal key={pain.title} delay={index * 0.08} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-navy/10 bg-paper p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
                  <pain.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-navy">
                  {pain.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  {pain.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
