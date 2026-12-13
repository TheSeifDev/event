"use client";

import { useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";
import { buildQrPath, SAMPLE_PAYLOAD } from "./qr";

const STEPS = [
  {
    number: "01",
    title: "Create the event",
    body: "Set the name, date, venue and capacity from your dashboard in under a minute.",
  },
  {
    number: "02",
    title: "Share the registration link",
    body: "Every event gets a public link. Post it anywhere — attendees sign up without creating an account.",
  },
  {
    number: "03",
    title: "Attendees get a QR ticket",
    body: "Registration confirms instantly and a personal QR ticket lands in their inbox.",
  },
  {
    number: "04",
    title: "Scan at the door, live",
    body: "Staff scan tickets in and out while check-in numbers update on the dashboard in real time.",
  },
];

function CreateVisual() {
  return (
    <div className="rounded-3xl bg-white p-8 text-navy shadow-2xl shadow-black/40">
      <p className="text-xs font-semibold tracking-widest text-navy/50 uppercase">
        New event
      </p>
      <p className="mt-2 text-xl font-bold">Cairo Tech Summit 2026</p>
      <p className="mt-1 text-sm text-navy/60">Fri, 12 June 2026 · 18:00</p>
      <div className="mt-5">
        <div className="flex justify-between text-xs font-semibold text-navy/60">
          <span>Capacity</span>
          <span>400</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-navy/10" />
      </div>
    </div>
  );
}

function ShareVisual() {
  return (
    <div className="rounded-3xl bg-white p-8 text-navy shadow-2xl shadow-black/40">
      <span className="inline-flex rounded-full bg-brand-green/15 px-3 py-1 text-xs font-bold text-brand-green uppercase">
        Public link
      </span>
      <p className="mt-4 font-mono text-sm font-semibold break-all">
        /e/cairo-tech-summit
      </p>
      <p className="mt-3 text-sm text-navy/60">
        Post it anywhere. Attendees register without an account.
      </p>
    </div>
  );
}

function TicketVisual({ path, size }: { path: string; size: number }) {
  return (
    <div className="flex items-center gap-5 rounded-3xl bg-white p-8 text-navy shadow-2xl shadow-black/40">
      <svg
        viewBox={`-2 -2 ${size + 4} ${size + 4}`}
        className="h-32 w-32 shrink-0"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Sample ticket QR code"
      >
        <path d={path} fill="#14163A" />
      </svg>
      <div>
        <p className="text-xs font-semibold tracking-widest text-navy/50 uppercase">
          Ticket #0142
        </p>
        <p className="mt-1 text-lg font-bold">Layla Hassan</p>
        <p className="mt-1 text-sm text-navy/60">Sent by email</p>
      </div>
    </div>
  );
}

function DoorVisual() {
  return (
    <div className="rounded-3xl bg-brand-green p-8 text-white shadow-2xl shadow-black/40">
      <p className="text-xs font-semibold tracking-widest uppercase">
        Checked in
      </p>
      <p className="mt-2 text-2xl font-bold">Layla Hassan</p>
      <p className="mt-4 text-sm font-semibold tracking-widest uppercase">
        Now: inside
      </p>
    </div>
  );
}

/**
 * The four steps are a plain vertical stack by default, so they read without
 * JS and on small screens. On wide screens with motion enabled the section
 * pins and the track scrubs sideways.
 */
export function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const qr = useMemo(() => buildQrPath(SAMPLE_PAYLOAD), []);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const section = sectionRef.current;
          const viewport = viewportRef.current;
          const track = trackRef.current;
          const progress = progressRef.current;
          if (!section || !viewport || !track || !progress) return;

          const panels = gsap.utils.toArray<HTMLElement>(track.children);
          const previousHeight = section.style.height;
          const previousOverflow = section.style.overflow;

          gsap.set(section, { height: "100vh", overflow: "hidden" });
          gsap.set(viewport, {
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            flex: "1 1 auto",
          });
          gsap.set(track, {
            display: "flex",
            flexDirection: "row",
            width: "max-content",
            flexShrink: 0,
            marginTop: 0,
          });
          gsap.set(panels, { width: "100vw", flexShrink: 0 });

          const distance = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);

          const tween = gsap.to(track, { x: () => -distance(), ease: "none" });
          const fill = gsap.fromTo(
            progress,
            { scaleX: 0 },
            { scaleX: 1, ease: "none", transformOrigin: "left center" }
          );
          const trigger = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            animation: tween,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          });
          const fillTrigger = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: true,
            animation: fill,
          });

          return () => {
            trigger.kill();
            fillTrigger.kill();
            tween.kill();
            fill.kill();
            section.style.height = previousHeight;
            section.style.overflow = previousOverflow;
          };
        }
      );
      return () => media.revert();
    },
    { scope: sectionRef }
  );

  const visuals = [
    <CreateVisual key="create" />,
    <ShareVisual key="share" />,
    <TicketVisual key="ticket" path={qr.path} size={qr.size} />,
    <DoorVisual key="door" />,
  ];

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-navy text-white"
    >
      <div className="mx-auto flex max-w-6xl flex-col px-5 py-20 lg:h-full lg:max-w-none lg:px-8 lg:pt-24 lg:pb-10">
        <div className="mx-auto w-full max-w-6xl">
          <p className="text-sm font-semibold tracking-widest text-gold uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Four steps from empty hall to full house
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            One flow for the organiser, the attendee and the door team — no
            spreadsheets, no paper lists, no double check-ins.
          </p>
          <div
            aria-hidden="true"
            className="mt-6 hidden h-0.5 w-full bg-white/10 lg:block"
          >
            <div ref={progressRef} className="h-full w-full origin-left scale-x-0 bg-gold" />
          </div>
        </div>

        <div ref={viewportRef} className="lg:min-h-0 lg:flex-1">
          <ol ref={trackRef} className="mt-10 flex flex-col gap-10">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2 lg:items-center lg:gap-12">
                  <div>
                    <span
                      aria-hidden="true"
                      className="block text-[clamp(5rem,11vw,10rem)] leading-none font-black text-white/10"
                    >
                      {step.number}
                    </span>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 max-w-md text-lg text-white/70 lg:text-xl">
                      {step.body}
                    </p>
                  </div>
                  <div className="max-w-lg">{visuals[index]}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
