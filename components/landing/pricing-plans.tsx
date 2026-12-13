"use client";

import Link from "next/link";
import { ArrowRight, Check, MessageSquare, Sparkles } from "lucide-react";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";
import { Magnetic } from "@/components/motion/magnetic";

const PLANS = [
  {
    name: "Starter",
    badge: "Free forever",
    price: "$0",
    period: "/ month",
    description:
      "For solo organizers and community meetups getting their first door running.",
    features: [
      "Up to 100 attendees per event",
      "Public registration link",
      "QR tickets emailed automatically",
      "Single door scanner account",
      "Live check-in counter",
    ],
    cta: "Start for free",
    href: "/login",
    variant: "standard" as const,
  },
  {
    name: "Pro",
    badge: "Most popular",
    price: "$29",
    period: "/ month",
    description:
      "For active organizers running full-capacity events with teams at the door.",
    features: [
      "Unlimited attendees & capacity enforcement",
      "Multiple ticket types with separate quotas",
      "Unlimited door staff accounts",
      "Manual check-in by name or phone",
      "Live analytics & instant CSV export",
    ],
    cta: "Get started with Pro",
    href: "/login",
    variant: "featured" as const,
  },
  {
    name: "Enterprise",
    badge: "Custom offer",
    price: "Let’s talk",
    period: "",
    description:
      "Tailored for festivals, universities, and multi-gate venues. Contact us for a custom offer.",
    features: [
      "Custom volume & multi-event pricing",
      "Branded ticket emails & custom domain",
      "Dedicated onboarding & gate setup",
      "Priority event-day support",
      "Custom integrations & reporting",
    ],
    cta: "Contact us for an offer",
    href: "/contact",
    variant: "offer" as const,
  },
] as const;

export function PricingPlans({ darkSurface = false }: { darkSurface?: boolean }) {
  return (
    <StaggerGrid className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
      {PLANS.map((plan) => {
        const isFeatured = plan.variant === "featured";
        const isOffer = plan.variant === "offer";

        return (
          <div key={plan.name} data-stagger-item className="h-full">
            <TiltCard
              maxTilt={4}
              className="h-full rounded-3xl"
              glowColor={
                isFeatured
                  ? "rgba(234, 179, 8, 0.28)"
                  : "rgba(255, 255, 255, 0.14)"
              }
            >
              <div
                className={
                  isFeatured
                    ? "relative flex h-full flex-col overflow-hidden rounded-3xl border border-gold/50 bg-navy p-8 text-white shadow-[0_25px_70px_-15px_rgba(234,179,8,0.28)]"
                    : darkSurface
                      ? "relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] p-8 text-white backdrop-blur-md transition-colors hover:border-white/30"
                      : "relative flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white p-8 text-navy shadow-xl shadow-navy/10"
                }
              >
                {isFeatured ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gold/25 blur-3xl"
                  />
                ) : null}

                <div className="relative flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold tracking-tight">
                    {plan.name}
                  </h3>
                  <span
                    className={
                      isFeatured
                        ? "inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-bold tracking-wide text-navy uppercase"
                        : isOffer
                          ? darkSurface
                            ? "inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-bold tracking-wide text-gold uppercase"
                            : "inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-bold tracking-wide text-navy uppercase"
                          : darkSurface
                            ? "rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80"
                            : "rounded-full bg-brand-green/15 px-3 py-1 text-xs font-bold text-brand-green"
                    }
                  >
                    {isFeatured ? (
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    ) : null}
                    {isOffer ? (
                      <MessageSquare className="h-3 w-3" aria-hidden="true" />
                    ) : null}
                    {plan.badge}
                  </span>
                </div>

                <div className="relative mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black tracking-tight sm:text-5xl">
                    {plan.price}
                  </span>
                  {plan.period ? (
                    <span
                      className={
                        isFeatured || darkSurface
                          ? "text-sm font-medium text-white/60"
                          : "text-sm font-medium text-navy/50"
                      }
                    >
                      {plan.period}
                    </span>
                  ) : null}
                </div>

                <p
                  className={
                    isFeatured || darkSurface
                      ? "relative mt-3 text-sm leading-relaxed text-white/70"
                      : "relative mt-3 text-sm leading-relaxed text-navy/65"
                  }
                >
                  {plan.description}
                </p>

                <ul className="relative mt-7 flex flex-1 flex-col gap-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={
                        isFeatured || darkSurface
                          ? "flex items-start gap-2.5 text-sm text-white/85"
                          : "flex items-start gap-2.5 text-sm text-navy/80"
                      }
                    >
                      <span
                        className={
                          isFeatured
                            ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold"
                            : isOffer && darkSurface
                              ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold"
                              : darkSurface
                                ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/20 text-brand-green"
                                : "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green"
                        }
                      >
                        <Check
                          className="h-3 w-3"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="relative mt-8">
                  <Magnetic>
                    <Link
                      href={plan.href}
                      className={
                        isFeatured
                          ? "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy shadow-[0_0_30px_-5px_rgba(234,179,8,0.45)] transition hover:bg-gold/90"
                          : isOffer
                            ? darkSurface
                              ? "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-6 font-semibold text-gold transition hover:bg-gold hover:text-navy"
                              : "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-navy/20 bg-paper px-6 font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white"
                            : darkSurface
                              ? "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/25 px-6 font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
                              : "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 font-semibold text-white transition hover:bg-navy/90"
                      }
                    >
                      {plan.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </TiltCard>
          </div>
        );
      })}
    </StaggerGrid>
  );
}
