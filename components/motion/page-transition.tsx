"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Overlay wipe on client-side navigation.
 *
 * The App Router navigates first and this overlay then reveals the new page,
 * so it can never delay or block a route change. It is pointer-events-none and
 * aria-hidden, holds no focus, and the CSS animation is disabled entirely
 * under prefers-reduced-motion.
 */
export function PageTransition() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const [wipe, setWipe] = useState(0);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    setWipe((count) => count + 1);
  }, [pathname]);

  if (wipe === 0) return null;

  return (
    <div
      key={wipe}
      aria-hidden="true"
      className="motion-page-wipe pointer-events-none fixed inset-0 z-[100] bg-navy"
    />
  );
}
