"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import * as QRCode from "qrcode";
import { toPng } from "html-to-image";

interface TicketData {
  id: string;
  eventId: string;
  attendee: {
    name: string;
    email: string;
    phone: string;
  };
  status: string;
  createdAt: string;
}

function TicketContent() {
  const { token } = useParams<{ token: string }>();

  const ticketRef = useRef<HTMLDivElement>(null);

  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTicket() {
      try {
        const response = await fetch(`/api/t/${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Ticket not found.");
        }

        if (cancelled) return;

        setTicket(data.ticket);

        const qr = await QRCode.toDataURL(window.location.href, {
          width: 250,
          margin: 2,
        });

        if (!cancelled) {
          setQrCode(qr);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTicket();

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

      const link = document.createElement("a");
      link.download = "my-event-ticket.png";
      link.href = image;
      link.click();
    } catch {
      setError("Could not download the ticket. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg text-violet-600">Loading your ticket...</p>
      </main>
    );
  }

  if (error || !ticket) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Ticket Not Found
          </h1>
          <p className="mt-3 text-slate-500">
            {error || "We could not find this ticket."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">
            Event Ticket
          </p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Your Ticket
          </h1>
          <p className="mt-2 text-slate-500">
            Keep this ticket ready when attending the event.
          </p>
        </div>

        <div
          ref={ticketRef}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="bg-violet-600 px-6 py-5 text-white">
            <p className="text-sm text-violet-100">
              Registration confirmed
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              You are registered!
            </h2>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <div>
              <p className="text-sm text-slate-500">Attendee Name</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {ticket.attendee.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Email Address</p>
              <p className="mt-1 break-all font-medium text-slate-900">
                {ticket.attendee.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Phone Number</p>
              <p className="mt-1 font-medium text-slate-900">
                {ticket.attendee.phone}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Ticket Status</p>
              <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                Valid
              </span>
            </div>

            <div className="border-t border-dashed border-slate-200 pt-6 text-center">
              <h3 className="font-semibold text-slate-900">
                Your QR Code
              </h3>

              {qrCode && (
                <img
                  src={qrCode}
                  alt="Ticket QR Code"
                  className="mx-auto mt-4 h-56 w-56"
                />
              )}

              <p className="mt-3 text-sm text-slate-500">
                Keep this QR code available for your event ticket.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading || !qrCode}
          className="mt-6 w-full rounded-xl bg-violet-600 px-5 py-4 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {downloading ? "Preparing Download..." : "Download Ticket PNG"}
        </button>

        {error && (
          <p className="mt-3 text-center text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}

export default function TicketPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-lg text-violet-600">Loading your ticket...</p>
        </main>
      }
    >
      <TicketContent />
    </Suspense>
  );
}
