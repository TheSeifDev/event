"use client";

import { useMemo, useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, registerMotion, ScrollTrigger } from "@/lib/motion/register";
import { buildQrPath, SAMPLE_PAYLOAD } from "./qr";

// Each half-width gradient layer paints white everywhere except a 12px
// transparent circle at its outer corner; main and stub notches meet on the
// tear line to form the semicircular punches.
const MAIN_BACKGROUND: CSSProperties = {
  background:
    "radial-gradient(circle 12px at 0 100%, transparent 11.5px, #ffffff 12px) left bottom / 50% 100% no-repeat, radial-gradient(circle 12px at 100% 100%, transparent 11.5px, #ffffff 12px) right bottom / 50% 100% no-repeat",
};

const STUB_BACKGROUND: CSSProperties = {
  background:
    "radial-gradient(circle 12px at 0 0, transparent 11.5px, #ffffff 12px) left top / 50% 100% no-repeat, radial-gradient(circle 12px at 100% 0, transparent 11.5px, #ffffff 12px) right top / 50% 100% no-repeat",
};

interface HeroTicketProps {
  /**
   * Receives the paused tear timeline so a parent can scrub it inside its own
   * pinned sequence. Without it the tear follows the ticket's own scroll range.
   */
  onTear?: (tear: gsap.core.Timeline) => void;
}

export function HeroTicket({ onTear }: HeroTicketProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const qr = useMemo(() => buildQrPath(SAMPLE_PAYLOAD), []);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = rootRef.current?.closest("section") ?? rootRef.current;
        if (!section) return;

        // Transform-only: an opacity entrance leaves the ticket invisible when
        // GSAP's rAF ticker is paused (background tab, throttled main thread).
        const entrance = gsap
          .timeline()
          .from(floatRef.current, {
            y: 48,
            rotate: -5,
            duration: 0.9,
            ease: "power3.out",
          })
          .to(floatRef.current, {
            y: -10,
            duration: 3.2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });

        // The ticket tears at the perforation while the hero scrolls past,
        // then the stub is scanned at the door.
        const tear = gsap.timeline();
        tear
          .to(mainRef.current, { yPercent: -10, rotate: -2, ease: "none", duration: 1 }, 0)
          .to(
            stubRef.current,
            { yPercent: 34, xPercent: 3, rotate: 5, ease: "none", duration: 1 },
            0
          )
          .fromTo(
            beamRef.current,
            { yPercent: -100 },
            { yPercent: 100, ease: "none", duration: 0.5 },
            0.35
          )
          .fromTo(
            stampRef.current,
            { scale: 0, rotate: -16 },
            { scale: 1, rotate: -6, duration: 0.2, ease: "back.out(2)" },
            0.8
          );

        if (onTear) {
          onTear(tear);
          return () => {
            tear.kill();
            entrance.kill();
          };
        }

        tear.pause();
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
          animation: tear,
        });

        return () => {
          trigger.kill();
          tear.kill();
          entrance.kill();
        };
      });

      media.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = tiltRef.current;
          const section = rootRef.current?.closest("section");
          if (!el || !section) return;

          gsap.set(el, { transformPerspective: 900 });
          const rotateY = gsap.quickTo(el, "rotationY", {
            duration: 0.6,
            ease: "power3.out",
          });
          const rotateX = gsap.quickTo(el, "rotationX", {
            duration: 0.6,
            ease: "power3.out",
          });

          const onMove = (event: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const nx =
              (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const ny =
              (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            rotateY(gsap.utils.clamp(-1, 1, nx) * 7);
            rotateX(gsap.utils.clamp(-1, 1, -ny) * 7);
          };
          const onLeave = () => {
            rotateY(0);
            rotateX(0);
          };

          section.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);
          return () => {
            section.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
          };
        }
      );

      return () => media.revert();
    },
    { scope: rootRef, dependencies: [onTear] }
  );

  return (
    <div ref={rootRef} className="relative mx-auto w-full max-w-sm">
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-full bg-gold/20 blur-3xl"
      />
      <div ref={floatRef}>
        <div ref={tiltRef}>
          <div className="rounded-[28px] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.6),0_0_45px_-10px_rgba(234,179,8,0.22)]">
            <div
              ref={mainRef}
              style={MAIN_BACKGROUND}
              className="overflow-hidden rounded-t-[28px]"
            >
              <div className="rounded-t-[28px] border border-b-0 border-white/15 bg-navy px-6 pt-5 pb-6 text-white">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
                  Registration confirmed
                </p>
                <h3 className="mt-2 text-xl leading-snug font-bold">
                  Cairo Tech Summit 2026
                </h3>
                <p className="mt-1 text-sm text-white/70">
                  Fri, 12 June 2026 · 18:00 · GUC Campus, New Cairo
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-4 px-6 py-5 text-sm">
                <div>
                  <dt className="text-xs tracking-wider text-navy/50 uppercase">
                    Attendee
                  </dt>
                  <dd className="mt-1 font-semibold text-navy">Layla Hassan</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-wider text-navy/50 uppercase">
                    Ticket
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-navy">
                    #0142
                  </dd>
                </div>
              </dl>
            </div>

            <div
              ref={stubRef}
              style={STUB_BACKGROUND}
              className="relative rounded-b-[28px] px-6 py-6"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-5 top-0 border-t-2 border-dashed border-navy/20"
              />
              <div className="flex items-center gap-5">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                  <svg
                    viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
                    className="h-24 w-24"
                    shapeRendering="crispEdges"
                    role="img"
                    aria-label="Sample ticket QR code"
                  >
                    <path d={qr.path} fill="#14163A" />
                  </svg>
                  <div
                    ref={beamRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 -translate-y-full"
                  >
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-gold" />
                  </div>
                  <span
                    ref={stampRef}
                    aria-hidden="true"
                    className="absolute inset-0 flex scale-0 items-center justify-center"
                  >
                    <span className="rounded-full bg-brand-green px-2.5 py-1 text-[11px] font-black tracking-wider text-white uppercase shadow-lg">
                      Checked in
                    </span>
                  </span>
                </div>
                <div>
                  <p className="text-xs tracking-widest text-navy/50 uppercase">
                    Scan at the door
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-navy">
                    9F2C4A7E…
                  </p>
                  <p className="mt-2 text-xs text-navy/60">
                    One scan in, one scan out — never twice.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
