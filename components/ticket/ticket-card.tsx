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
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-red">
          Event Ticket
        </p>
        <h1 className="mt-3 text-3xl font-bold text-navy">Your Ticket</h1>
        <p className="mt-2 text-sm text-navy/70">
          Keep this ticket ready when attending the event.
        </p>
      </header>

      <div
        ref={ticketRef}
        className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm"
      >
        <div className="bg-navy px-6 py-5 text-white">
          <p className="text-sm text-gold">Registration confirmed</p>
          <h2 className="mt-1 text-2xl font-bold">{eventName}</h2>
          <p className="mt-1 text-sm text-white/70">
            {startsAt}
            {location ? ` · ${location}` : ""}
          </p>
          {ticketTypeName ? (
            <span className="mt-3 inline-block rounded-full bg-gold/20 px-3 py-1 text-sm font-semibold text-gold">
              {ticketTypeName}
            </span>
          ) : null}
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div>
            <p className="text-sm text-navy/60">Attendee Name</p>
            <p className="mt-1 text-lg font-semibold text-navy">
              {attendeeName}
            </p>
          </div>

          <div>
            <p className="text-sm text-navy/60">Email Address</p>
            <p className="mt-1 break-all font-medium text-navy">{email}</p>
          </div>

          {phone ? (
            <div>
              <p className="text-sm text-navy/60">Phone Number</p>
              <p className="mt-1 font-medium text-navy">{phone}</p>
            </div>
          ) : null}

          <div>
            <p className="text-sm text-navy/60">Ticket Status</p>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="border-t border-dashed border-navy/15 pt-6 text-center">
            <h3 className="font-semibold text-navy">Your QR Code</h3>

            {qrCode ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={qrCode}
                alt="Ticket QR code"
                className="mx-auto mt-4 h-56 w-56"
              />
            ) : (
              <div className="mx-auto mt-4 h-56 w-56 animate-pulse rounded-lg bg-paper" />
            )}

            <p className="mt-3 text-sm text-navy/70">
              Show this code at the door to check in.
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={handleDownload}
        disabled={downloading || !qrCode}
        className="mt-6 w-full rounded-xl bg-gold px-5 py-4 font-semibold text-navy transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {downloading ? "Preparing Download…" : "Download Ticket PNG"}
      </button>

      {error ? (
        <p className="mt-3 text-center text-sm text-brand-red">{error}</p>
      ) : null}
    </>
  );
}
