"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  CalendarDays,
  LayoutDashboard,
  QrCode,
  Users,
} from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { gsap, registerMotion } from "@/lib/motion/register";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: CalendarDays, label: "Events", active: false },
  { icon: Users, label: "Attendees", active: false },
  { icon: QrCode, label: "Door staff", active: false },
];

const ATTENDEES = [
  { name: "Layla Hassan", type: "General", status: "Inside" },
  { name: "Omar Farouk", type: "VIP", status: "Inside" },
  { name: "Nour Adel", type: "General", status: "Outside" },
];

export function OrganizerDashboardPreview() {
  const figureRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const figure = figureRef.current;
        const frame = frameRef.current;
        if (!figure || !frame) return;

        gsap.set(figure, { transformPerspective: 1200 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: figure,
            start: "top 82%",
            once: true,
          },
        });

        tl.from(frame, {
          rotationX: 7,
          y: 44,
          scale: 0.96,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform",
        })
          .from(
            figure.querySelectorAll("[data-progress-bar]"),
            {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.85,
              stagger: 0.12,
              ease: "power3.out",
            },
            0.25
          )
          .from(
            figure.querySelectorAll("[data-attendee-row]"),
            {
              x: -16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              ease: "power2.out",
            },
            0.35
          );

        return () => tl.kill();
      });

      return () => media.revert();
    },
    { scope: figureRef }
  );

  return (
    <figure ref={figureRef} className="mt-12">
      <div
        ref={frameRef}
        className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-2xl shadow-navy/15"
      >
        <div className="flex items-center justify-between gap-3 border-b border-navy/10 px-5 py-3.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-red/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-gold/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green/70" />
          </span>
          <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold text-navy/60">
            Illustrative preview
          </span>
        </div>

        <div className="grid lg:grid-cols-[13.5rem_1fr]">
          <nav
            aria-label="Dashboard preview navigation"
            className="hidden border-r border-navy/10 bg-paper p-4 lg:block"
          >
            {NAV_ITEMS.map((item) => (
              <span
                key={item.label}
                className={
                  item.active
                    ? "mb-1 flex items-center gap-2.5 rounded-xl bg-navy px-3 py-2.5 text-sm font-semibold text-white"
                    : "mb-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-navy/60"
                }
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </span>
            ))}
          </nav>

          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-widest text-navy/40 uppercase">
                  Fri, 12 June 2026 · GUC Campus, New Cairo
                </p>
                <p className="mt-1 text-xl font-bold text-navy">
                  Cairo Tech Summit 2026
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/15 px-3 py-1 text-xs font-bold text-navy">
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-green"
                  aria-hidden="true"
                />
                Live
              </span>
            </div>

            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-paper p-4">
                <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                  Registered
                </dt>
                <dd className="mt-1 text-2xl font-black text-navy">
                  <CountUp value={486} />
                  <span className="text-base font-bold text-navy/40"> / 500</span>
                </dd>
              </div>
              <div className="rounded-2xl bg-paper p-4">
                <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                  Checked in
                </dt>
                <dd className="mt-1 text-2xl font-black text-navy">
                  <CountUp value={312} />
                </dd>
              </div>
              <div className="rounded-2xl bg-paper p-4">
                <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                  Seats left
                </dt>
                <dd className="mt-1 text-2xl font-black text-navy">
                  <CountUp value={14} />
                </dd>
              </div>
            </dl>

            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-navy/10">
              <div
                data-progress-bar
                className="h-full rounded-full bg-gold"
                style={{ width: "97.2%" }}
                aria-hidden="true"
              />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy">General</span>
                  <span className="text-navy/50">386 / 400</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy/10">
                  <div
                    data-progress-bar
                    className="h-full rounded-full bg-brand-green"
                    style={{ width: "96.5%" }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy">VIP</span>
                  <span className="rounded-full bg-brand-red/10 px-2 py-0.5 text-xs font-bold text-brand-red">
                    Sold out
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy/10">
                  <div
                    data-progress-bar
                    className="h-full w-full rounded-full bg-brand-red/60"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <ul className="mt-6 divide-y divide-navy/5 rounded-2xl border border-navy/10">
              {ATTENDEES.map((attendee) => (
                <li
                  key={attendee.name}
                  data-attendee-row
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy/5 text-xs font-bold text-navy/60">
                      {attendee.name.charAt(0)}
                    </span>
                    <span className="text-sm font-semibold text-navy">
                      {attendee.name}
                    </span>
                  </span>
                  <span className="hidden text-xs text-navy/50 sm:block">
                    {attendee.type}
                  </span>
                  <span
                    className={
                      attendee.status === "Inside"
                        ? "rounded-full bg-brand-green/15 px-2.5 py-0.5 text-xs font-bold text-navy"
                        : "rounded-full bg-navy/5 px-2.5 py-0.5 text-xs font-bold text-navy/60"
                    }
                  >
                    {attendee.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-sm text-navy/50">
        Sample layout with fictional data — not a real event.
      </figcaption>
    </figure>
  );
}
