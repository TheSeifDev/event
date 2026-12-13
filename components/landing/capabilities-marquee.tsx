import { Marquee } from "@/components/motion/marquee";

const CAPABILITIES = [
  "Public registration links",
  "QR tickets by email",
  "One scan in · one scan out",
  "Capacity enforcement",
  "Live check-in stats",
  "CSV export",
  "Staff assignments",
  "Isolated workspaces",
];

export function CapabilitiesMarquee() {
  return (
    <section
      aria-label="Platform capabilities"
      className="border-y border-navy/10 bg-gold text-navy"
    >
      <Marquee speed={32} className="py-3.5">
        {CAPABILITIES.map((item) => (
          <span
            key={item}
            className="flex items-center gap-6 pr-6 text-sm font-semibold tracking-wide whitespace-nowrap"
          >
            {item}
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-navy/40" />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
