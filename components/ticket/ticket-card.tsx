"use client";

import { useEffect, useRef, useState } from "react";
import * as QRCode from "qrcode";
import { toPng } from "html-to-image";

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  outside: { label: "Not checked in", className: "bg-gold/25 text-navy" },
  inside: { label: "Inside", className: "bg-brand-green/15 text-brand-green" },
  cancelled: { label: "Cancelled", className: "bg-brand-red/10 text-brand-red" },
};

interface TicketCardProps {
  token: string;
  status: string;
  attendeeName: string;
  email: string;
  phone: string;
  eventName: string;
  ticketTypeName: string | null;
  startsAt: string;
  location: string;
}

export function TicketCard({
  token,
  status,
  attendeeName,
  email,
  phone,
  eventName,
  ticketTypeName,
  startsAt,
  location,
}: TicketCardProps) {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [qrCode, setQrCode] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const badge = STATUS_STYLES[status] ?? STATUS_STYLES.outside;

  // The QR payload is the opaque ticket token itself — that is what the door
  // scanner posts to the scan endpoint.
  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(token, { width: 500, margin: 2 })
      .then((dataUrl) => {
        if (!cancelled) setQrCode(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setError("Could not generate the QR code.");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleDownload() {
    if (!ticketRef.current) return;

    try {
      setDownloading(true);

      const image = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const safeName =
        eventName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
        "event";

      const link = document.createElement("a");
      link.download = `${safeName}-ticket.png`;
      link.href = image;
      link.click();
    } catch {
      setError("Could not download the ticket. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <header className="mb-8 text-center">
        <p className="text-sm font-semibold tracking-widest text-brand-red uppercase">
          Your ticket
        </p>
        <h1 className="mt-3 text-3xl font-bold text-navy">Ready for the door</h1>
        <p className="mt-2 text-sm text-navy/70">
          Keep this ticket on your phone when you arrive.
        </p>
      </header>

      <div
        ref={ticketRef}
        className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-xl shadow-navy/10"
      >
        <div className="bg-navy px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-gold uppercase">
                Registration confirmed
              </p>
              <h2 className="mt-2 text-2xl leading-snug font-bold">{eventName}</h2>
            </div>
            {ticketTypeName ? (
              <span className="rounded-full bg-gold px-3 py-1 text-sm font-bold text-navy">
                {ticketTypeName}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-white/70">
            {startsAt}
            {location ? ` · ${location}` : ""}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <dl className="grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Attendee
              </dt>
              <dd className="mt-1 text-lg font-semibold text-navy">
                {attendeeName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Status
              </dt>
              <dd className="mt-1">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${badge.className}`}
                >
                  {badge.label}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                Email
              </dt>
              <dd className="mt-1 break-all font-medium text-navy">{email}</dd>
            </div>
            {phone ? (
              <div>
                <dt className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
                  Phone
                </dt>
                <dd className="mt-1 font-medium text-navy">{phone}</dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-7 border-t-2 border-dashed border-navy/15 pt-7 text-center">
            <h3 className="text-sm font-semibold tracking-widest text-navy/50 uppercase">
              Scan at the door
            </h3>

            {qrCode ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={qrCode}
                alt="Ticket QR code"
                className="mx-auto mt-4 h-56 w-56 rounded-lg"
              />
            ) : (
              <div className="mx-auto mt-4 h-56 w-56 animate-pulse rounded-lg bg-paper" />
            )}

            <p className="mt-3 text-sm text-navy/70">
              One scan in, one scan out — never twice.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-navy/15 bg-paper/70 px-6 py-4 sm:px-8">
          <span className="text-xs font-semibold tracking-wider text-navy/50 uppercase">
            Ticket code
          </span>
          <span className="font-mono text-xs font-semibold text-navy">
            {token.slice(0, 8)}…{token.slice(-4)}
          </span>
        </div>
      </div>

      <button
        onClick={handleDownload}
        disabled={downloading || !qrCode}
        className="mt-6 w-full rounded-xl bg-gold px-5 py-4 font-semibold text-navy transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {downloading ? "Preparing download…" : "Download ticket PNG"}
      </button>

      {error ? (
        <p className="mt-3 text-center text-sm text-brand-red">{error}</p>
      ) : null}
    </>
  );
}
