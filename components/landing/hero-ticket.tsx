"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import * as QRCode from "qrcode";
import { prefersReducedMotion } from "./reduced-motion";

// Same shape as a real ticket: the QR payload is the raw 64-character hex token.
const SAMPLE_PAYLOAD = "9f2c4a7e1b8d3f6a0c5e2d9b7a4f1e8c3d6b9a2f5e8c1d4b7a0f3e6c9d2b5a8f";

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

function buildQrPath(payload: string): { path: string; size: number } {
  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (data[row * size + col]) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { path, size };
}

export function HeroTicket() {
  const ticketRef = useRef<HTMLDivElement>(null);
  const qr = useMemo(() => buildQrPath(SAMPLE_PAYLOAD), []);

  useEffect(() => {
    const el = ticketRef.current;
    if (!el || prefersReducedMotion()) return;

    // Transform-only: an opacity entrance leaves the ticket invisible when
    // GSAP's rAF ticker is paused (background tab, throttled main thread).
    const timeline = gsap
      .timeline()
      .from(el, {
        y: 48,
        rotate: -4,
        duration: 0.9,
        ease: "power3.out",
      })
      .to(el, {
        y: -12,
        rotate: 1.5,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

    return () => {
      timeline.kill();
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-full bg-gold/15 blur-3xl"
      />
      <div ref={ticketRef} className="relative">
        <div className="overflow-hidden rounded-[28px] shadow-2xl shadow-black/50">
          <div style={MAIN_BACKGROUND}>
            <div className="rounded-t-[28px] bg-navy px-6 pb-6 pt-5 text-white">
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

          <div style={STUB_BACKGROUND} className="relative px-6 py-6">
            <div
              aria-hidden="true"
              className="absolute inset-x-5 top-0 border-t-2 border-dashed border-navy/20"
            />
            <div className="flex items-center gap-5">
              <svg
                viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
                className="h-24 w-24 shrink-0"
                shapeRendering="crispEdges"
                role="img"
                aria-label="Sample ticket QR code"
              >
                <path d={qr.path} fill="#14163A" />
              </svg>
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
  );
}
