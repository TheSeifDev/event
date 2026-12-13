"use client";

import { useEffect } from "react";
import {
  CircleCheckBig,
  CircleX,
  Ticket,
  TriangleExclamationPoint,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScanResultState } from "./api";

const AUTO_DISMISS_MS = 3000;

interface ResultOverlayProps {
  result: ScanResultState;
  onDismiss: () => void;
}

export function ResultOverlay({ result, onDismiss }: ResultOverlayProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [result, onDismiss]);

  const theme =
    result.kind === "success"
      ? "bg-brand-green text-navy"
      : result.kind === "warning"
        ? "bg-gold text-navy"
        : "bg-brand-red text-white";
  const Icon =
    result.kind === "success"
      ? CircleCheckBig
      : result.kind === "warning"
        ? TriangleExclamationPoint
        : CircleX;

  return (
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss scan result"
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center",
        theme
      )}
    >
      <div className="scan-result-in flex max-h-full flex-col items-center justify-center gap-5 overflow-y-auto sm:gap-6">
        <Icon
          className="size-24 shrink-0 sm:size-32"
          strokeWidth={2.5}
          aria-hidden
        />
        {result.kind === "success" ? (
          <>
            <p className="text-4xl font-black tracking-wide uppercase sm:text-5xl">
              {result.status === "inside" ? "Checked in" : "Checked out"}
            </p>
            <p
              className="max-w-md text-2xl font-bold break-words sm:text-3xl"
              dir="auto"
            >
              {result.attendeeName}
            </p>
            {result.ticketTypeName ? (
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1 text-lg font-bold text-navy">
                <Ticket className="size-5 shrink-0" aria-hidden />
                <span dir="auto">{result.ticketTypeName}</span>
              </p>
            ) : null}
            <p className="text-xl font-semibold tracking-widest uppercase">
              Now: {result.status}
            </p>
          </>
        ) : (
          <>
            <p className="text-4xl font-black tracking-wide uppercase">
              {result.kind === "warning" ? "Warning" : "Rejected"}
            </p>
            <p className="max-w-md text-2xl font-bold break-words">
              {result.message}
            </p>
          </>
        )}
        <p
          className={cn(
            "text-sm font-medium",
            result.kind === "success" ? "text-navy" : "text-inherit"
          )}
        >
          Tap anywhere to dismiss
        </p>
      </div>
    </button>
  );
}
