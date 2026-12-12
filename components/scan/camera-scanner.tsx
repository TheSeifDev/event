"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RotateCw } from "lucide-react";
import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { TICKET_TOKEN_PATTERN } from "./api";

const DUPLICATE_READ_WINDOW_MS = 3000;

type CameraState =
  | { status: "starting" }
  | { status: "scanning" }
  | { status: "stopped" }
  | { status: "failed"; reason: string };

interface CameraScannerProps {
  onToken: (token: string) => void;
  onCameraFailure: () => void;
}

export function CameraScanner({ onToken, onCameraFailure }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastReadRef = useRef<{ token: string; at: number } | null>(null);
  const [cameraState, setCameraState] = useState<CameraState>({
    status: "starting",
  });

  // Refs keep the freshest parent callbacks so the video stream never has to
  // restart when the parent re-renders (which would drop frames mid-scan).
  const onTokenRef = useRef(onToken);
  const onCameraFailureRef = useRef(onCameraFailure);
  useEffect(() => {
    onTokenRef.current = onToken;
    onCameraFailureRef.current = onCameraFailure;
  });

  const stopCamera = useCallback(() => {
    const controls = controlsRef.current;
    controlsRef.current = null;
    controls?.stop();
    const video = videoRef.current;
    if (video && video.srcObject instanceof MediaStream) {
      for (const track of video.srcObject.getTracks()) {
        track.stop();
      }
      video.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    const video = videoRef.current;
    if (!video) return;

    if (!window.isSecureContext) {
      setCameraState({
        status: "failed",
        reason:
          "The camera needs a secure (HTTPS) connection. Use manual check-in below.",
      });
      onCameraFailureRef.current();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState({
        status: "failed",
        reason: "This browser does not expose a camera. Use manual check-in below.",
      });
      onCameraFailureRef.current();
      return;
    }

    setCameraState({ status: "starting" });

    const hints = new Map<DecodeHintType, unknown>([
      [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]],
      [DecodeHintType.TRY_HARDER, true],
    ]);
    const reader = new BrowserMultiFormatReader(hints);

    try {
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        video,
        (result, _error, activeControls) => {
          controlsRef.current = activeControls;
          if (!result) return;
          const token = result.getText().trim().toLowerCase();
          if (!TICKET_TOKEN_PATTERN.test(token)) return;
          const now = Date.now();
          const last = lastReadRef.current;
          if (
            last &&
            last.token === token &&
            now - last.at < DUPLICATE_READ_WINDOW_MS
          ) {
            return;
          }
          lastReadRef.current = { token, at: now };
          onTokenRef.current(token);
        }
      );
      controlsRef.current = controls;
      setCameraState({ status: "scanning" });
    } catch (error) {
      controlsRef.current = null;
      setCameraState({ status: "failed", reason: describeCameraError(error) });
      onCameraFailureRef.current();
    }
  }, [stopCamera]);

  useEffect(() => {
    // Deferred so the stream starts after mount settles; camera start always
    // updates state asynchronously from the effect's point of view.
    const frame = requestAnimationFrame(() => {
      void startCamera();
    });
    return () => {
      cancelAnimationFrame(frame);
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const failed = cameraState.status === "failed";

  return (
    <section
      aria-label="QR scanner"
      className="relative overflow-hidden rounded-2xl bg-navy"
    >
      <div className="relative aspect-4/3 w-full">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className="h-full w-full object-cover"
        />

        {cameraState.status === "scanning" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="size-3/5 rounded-2xl border-4 border-gold/80" />
          </div>
        )}

        {cameraState.status === "starting" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy px-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-gold text-navy">
              <Camera className="size-8" aria-hidden />
            </span>
            <p className="text-base font-semibold text-paper">
              Starting camera...
            </p>
          </div>
        )}

        {cameraState.status === "stopped" && (
          <button
            type="button"
            onClick={() => void startCamera()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy px-6 text-center"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-gold text-navy">
              <Camera className="size-8" aria-hidden />
            </span>
            <span className="text-base font-semibold text-paper">
              Camera stopped. Tap to scan again.
            </span>
          </button>
        )}

        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy px-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-red/20 text-brand-red">
              <CameraOff className="size-7" aria-hidden />
            </span>
            <p className="text-sm font-medium text-paper">
              {cameraState.reason}
            </p>
            <button
              type="button"
              onClick={() => void startCamera()}
              className="mt-1 flex min-h-12 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-navy"
            >
              <RotateCw className="size-4" aria-hidden />
              Try camera again
            </button>
          </div>
        )}
      </div>

      {cameraState.status === "scanning" && (
        <div className="flex items-center justify-between gap-3 border-t border-paper/10 px-4 py-3">
          <p className="text-xs font-medium text-paper/70">
            Hold the QR code inside the frame
          </p>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setCameraState({ status: "stopped" });
            }}
            className="flex min-h-10 shrink-0 items-center rounded-lg bg-paper/15 px-3 text-xs font-bold text-paper"
          >
            Stop camera
          </button>
        </div>
      )}
    </section>
  );
}

function describeCameraError(error: unknown): string {
  if (typeof DOMException !== "undefined" && error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Camera permission was denied. Allow camera access in your browser, or use manual check-in below.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "No camera was found on this device. Use manual check-in below.";
      case "NotReadableError":
      case "TrackStartError":
        return "The camera is already in use by another app. Close it and try again, or use manual check-in below.";
      case "OverconstrainedError":
      case "ConstraintNotSatisfiedError":
        return "This device has no camera matching the request. Use manual check-in below.";
      case "SecurityError":
        return "The camera is blocked because the page is not served over HTTPS. Use manual check-in below.";
      default:
        break;
    }
  }
  return "The camera could not start. Use manual check-in below.";
}
