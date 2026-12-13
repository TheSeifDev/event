"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CameraScanner } from "./camera-scanner";
import { DirectionButtons } from "./direction-buttons";
import { ManualSearch } from "./manual-search";
import { ResultOverlay } from "./result-overlay";
import { StatsHeader } from "./stats-header";
import {
  TICKET_TOKEN_PATTERN,
  postScan,
  type ScanDirection,
  type ScanResultState,
  type ScanTarget,
} from "./api";

interface ScanConsoleProps {
  eventId: string;
  eventName: string;
  trackExit: boolean;
}

export function ScanConsole({ eventId, eventName, trackExit }: ScanConsoleProps) {
  const [direction, setDirection] = useState<ScanDirection>("in");
  const [result, setResult] = useState<ScanResultState | null>(null);

  // The camera callback is captured once per stream; a ref keeps the armed
  // direction fresh so scans never use a stale mode.
  const directionRef = useRef(direction);
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const dismissResult = useCallback(() => setResult(null), []);

  const submitScan = useCallback(
    async (target: ScanTarget, scanDirection: ScanDirection) => {
      setResult(await postScan(eventId, scanDirection, target));
    },
    [eventId]
  );

  const handleToken = useCallback(
    (token: string) => {
      if (!TICKET_TOKEN_PATTERN.test(token)) {
        setResult({
          kind: "warning",
          message: "That QR code is not an attendee ticket.",
        });
        return;
      }
      void submitScan({ token }, directionRef.current);
    },
    [submitScan]
  );

  const handleManualAction = useCallback(
    async (ticketId: string, scanDirection: ScanDirection) => {
      await submitScan({ ticketId }, scanDirection);
    },
    [submitScan]
  );

  const handleCameraFailure = useCallback(() => {
    document
      .getElementById("manual-search")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <StatsHeader eventId={eventId} eventName={eventName} />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 p-4">
        <CameraScanner
          onToken={handleToken}
          onCameraFailure={handleCameraFailure}
        />
        <DirectionButtons
          direction={direction}
          onChange={setDirection}
          trackExit={trackExit}
        />
        <ManualSearch
          eventId={eventId}
          onAction={handleManualAction}
          trackExit={trackExit}
        />
      </main>
      {result && <ResultOverlay result={result} onDismiss={dismissResult} />}
    </div>
  );
}
