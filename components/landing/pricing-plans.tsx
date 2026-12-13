"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Check } from "lucide-react";
import { gsap, registerMotion } from "@/lib/motion/register";

type BillingCycle = "monthly" | "yearly";

const PLANS = [
  {
    name: "Starter",
    monthlyPrice: "$0",
    yearlyPrice: "$0",
    period: "/month",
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
    featured: false,
  },
  {
    name: "Pro",
    badge: "MOST POPULAR",
    monthlyPrice: "$29",
    yearlyPrice: "$23",
    period: "/month",
    description:
      "For active organizers running full-capacity events with teams at the door.",
    features: [
      "Unlimited attendees & capacity",
      "Multiple ticket types & quotas",
      "Unlimited door staff accounts",
      "Manual check-in by name or phone",
      "Live analytics & instant CSV export",
    ],
    cta: "Upgrade to Pro",
    href: "/login",
    featured: true,
  },
  {
    name: "Enterprise",
    monthlyPrice: "Custom",
    yearlyPrice: "Custom",
    period: "",
    description:
      "Tailored for festivals, universities, and multi-gate venues with custom needs.",
    features: [
      "Custom volume & multi-event pricing",
      "Branded ticket emails & domain",
      "Dedicated onboarding & gate setup",
      "Priority event-day support",
      "Custom integrations & reporting",
    ],
    cta: "Contact us",
    href: "/contact",
    featured: false,
  },
] as const;

export function PricingPlans({ darkSurface = false }: { darkSurface?: boolean }) {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        if (!root) return;

        const cards = root.querySelectorAll("[data-plan-card]");
        const tween = gsap.from(cards, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: root,
            start: "top 85%",
            once: true,
          },
        });

        return () => tween.kill();
      });

      return () => media.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="mx-auto max-w-5xl">
      <div className="mb-10 flex justify-center">
        <div
          role="group"
          aria-label="Billing cycle"
          className={`inline-flex items-center rounded-full p-1 ${
            darkSurface
              ? "border border-white/15 bg-white/10"
              : "bg-white shadow-sm ring-1 ring-navy/10"
          }`}
        >
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`rounded-full px-5 py-2 text-xs font-bold tracking-wider uppercase transition ${
              billing === "monthly"
                ? darkSurface
                  ? "bg-gold text-navy shadow-sm"
                  : "bg-navy text-white shadow-sm"
                : darkSurface
                  ? "text-white/70 hover:text-white"
                  : "text-navy/55 hover:text-navy"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`rounded-full px-5 py-2 text-xs font-bold tracking-wider uppercase transition ${
              billing === "yearly"
                ? darkSurface
                  ? "bg-gold text-navy shadow-sm"
                  : "bg-navy text-white shadow-sm"
                : darkSurface
                  ? "text-white/70 hover:text-white"
                  : "text-navy/55 hover:text-navy"
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      <div className="relative grid gap-6 lg:grid-cols-3 lg:items-center lg:gap-0">
        {PLANS.map((plan, index) => {
          const price =
            billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
          const isFeatured = plan.featured;

          if (isFeatured) {
            return (
              <div
                key={plan.name}
                data-plan-card
                className={`relative z-10 flex flex-col rounded-3xl p-8 text-white sm:p-9 lg:-my-5 lg:py-11 ${
                  darkSurface
                    ? "border border-gold/45 bg-gradient-to-b from-[#23275e] to-navy shadow-[0_30px_80px_-15px_rgba(234,179,8,0.28)]"
                    : "bg-navy shadow-[0_28px_70px_-15px_rgba(20,22,58,0.45)]"
                }`}
              >
                <div className="flex justify-end">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-widest text-gold uppercase">
                    {plan.badge}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black tracking-tight sm:text-[2.75rem]">
                    {price}
                  </span>
                  {plan.period ? (
                    <span className="text-sm font-medium text-white/65">
                      {plan.period}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-4 text-2xl font-bold tracking-tight">
                  {plan.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  {plan.description}
                </p>

                <ul className="mt-7 flex flex-1 flex-col gap-3.5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm font-medium text-white/90"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-white">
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

                <Link
                  href={plan.href}
                  className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-navy shadow-md transition hover:bg-gold"
                >
                  {plan.cta}
                </Link>
              </div>
            );
          }

          const sideRounding =
            index === 0
              ? "rounded-3xl lg:rounded-r-none"
              : "rounded-3xl lg:rounded-l-none";

          return (
            <div
              key={plan.name}
              data-plan-card
              className={`flex h-full flex-col bg-white p-8 text-navy shadow-[0_20px_50px_-15px_rgba(20,22,58,0.12)] sm:p-9 ${sideRounding}`}
            >
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-4xl font-black tracking-tight text-navy sm:text-[2.75rem]">
                  {price}
                </span>
                {plan.period ? (
                  <span className="text-sm font-medium text-navy/45">
                    {plan.period}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-4 text-2xl font-bold tracking-tight text-navy">
                {plan.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/55">
                {plan.description}
              </p>

              <ul className="mt-7 flex flex-1 flex-col gap-3.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-sm font-medium text-navy/70"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy/8 text-navy/70">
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

              <Link
                href={plan.href}
                className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-full bg-paper px-6 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
              >
                {plan.cta}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
