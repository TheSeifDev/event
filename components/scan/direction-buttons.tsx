"use client";

import { Check, LogIn, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScanDirection } from "./api";

interface DirectionButtonsProps {
  direction: ScanDirection;
  onChange: (direction: ScanDirection) => void;
  trackExit: boolean;
}

const OPTIONS: Array<{
  value: ScanDirection;
  label: string;
  icon: typeof LogIn;
  armedClass: string;
  idleClass: string;
}> = [
  {
    value: "in",
    label: "IN",
    icon: LogIn,
    armedClass: "border-brand-green bg-brand-green text-white",
    idleClass: "border-brand-green/30 bg-brand-green/10 text-brand-green",
  },
  {
    value: "out",
    label: "OUT",
    icon: LogOut,
    armedClass: "border-brand-red bg-brand-red text-white",
    idleClass: "border-brand-red/30 bg-brand-red/10 text-brand-red",
  },
];

export function DirectionButtons({
  direction,
  onChange,
  trackExit,
}: DirectionButtonsProps) {
  const options = trackExit
    ? OPTIONS
    : OPTIONS.filter((option) => option.value === "in");

  return (
    <section aria-label="Scan direction">
      <p className="mb-2 text-center text-xs font-bold tracking-widest text-navy/60 uppercase">
        Scanning direction
      </p>
      <div className={trackExit ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
        {options.map(({ value, label, icon: Icon, armedClass, idleClass }) => {
          const armed = direction === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={armed}
              onClick={() => onChange(value)}
              className={cn(
                "flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 font-black transition-colors",
                armed ? armedClass : idleClass
              )}
            >
              <span className="flex items-center gap-2 text-4xl">
                <Icon className="size-9" strokeWidth={2.5} aria-hidden />
                {label}
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-bold tracking-widest uppercase",
                  armed ? "opacity-90" : "opacity-0"
                )}
              >
                <Check className="size-3.5" aria-hidden />
                Armed
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
