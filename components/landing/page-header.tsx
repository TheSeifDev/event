import type { ReactNode } from "react";
import { SplitHeading } from "@/components/motion/split-heading";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-24 lg:px-8">
        <p className="text-sm font-semibold tracking-widest text-gold uppercase">
          {eyebrow}
        </p>
        <SplitHeading
          as="h1"
          className="mt-4 max-w-3xl text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl"
        >
          {title}
        </SplitHeading>
        <p className="mt-5 max-w-2xl text-lg text-white/70">{description}</p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
