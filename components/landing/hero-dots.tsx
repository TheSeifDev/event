"use client";

import { useEffect, useRef, type RefObject } from "react";

interface HeroDotsProps {
  containerRef: RefObject<HTMLElement | null>;
}

/**
 * Renders a subtle dot matrix concentrated at the top-center of the hero,
 * fading smoothly to transparent elsewhere. On pointer hover, nearby dots
 * shift from white to glowing gold and subtly react to the cursor.
 */
export function HeroDots({ containerRef }: HeroDotsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      targetActive: 0,
      active: 0,
    };

    const SPACING = 24;
    const BASE_RADIUS = 1.15;
    const INTERACT_RADIUS = 175;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      // Soft ambient glow at the top-center
      const topCenterX = width * 0.5;
      const topCenterY = height * 0.14;
      const ambientRadius = Math.max(width * 0.42, 320);

      const ambientGlow = ctx.createRadialGradient(
        topCenterX,
        topCenterY,
        0,
        topCenterX,
        topCenterY,
        ambientRadius
      );
      ambientGlow.addColorStop(0, "rgba(234, 179, 8, 0.14)");
      ambientGlow.addColorStop(0.45, "rgba(255, 255, 255, 0.04)");
      ambientGlow.addColorStop(1, "rgba(20, 22, 58, 0)");
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, width, height);

      // Cursor spotlight glow when hovering
      if (pointer.active > 0.01) {
        const cursorGlow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          INTERACT_RADIUS * 1.15
        );
        cursorGlow.addColorStop(
          0,
          `rgba(250, 204, 21, ${0.18 * pointer.active})`
        );
        cursorGlow.addColorStop(
          0.5,
          `rgba(234, 179, 8, ${0.07 * pointer.active})`
        );
        cursorGlow.addColorStop(1, "rgba(234, 179, 8, 0)");
        ctx.fillStyle = cursorGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // Elliptical falloff radii for top-center dot visibility
      const maskRx = Math.max(width * 0.42, 260);
      const maskRy = Math.max(height * 0.44, 240);

      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      const offsetX = (width - (cols - 1) * SPACING) / 2;

      for (let row = 0; row < rows; row++) {
        const py = row * SPACING + 12;
        const dyMask = (py - topCenterY) / maskRy;

        for (let col = 0; col < cols; col++) {
          const px = offsetX + col * SPACING;
          const dxMask = (px - topCenterX) / maskRx;

          // 1 at top-center, smoothly fading to 0 elsewhere
          const maskDistSq = dxMask * dxMask + dyMask * dyMask;
          const baseMask = Math.max(0, 1 - maskDistSq);
          const baseAlpha = baseMask * baseMask * 0.34;

          let hoverInfluence = 0;
          let drawX = px;
          let drawY = py;

          if (pointer.active > 0.01) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < INTERACT_RADIUS) {
              const t = 1 - dist / INTERACT_RADIUS;
              hoverInfluence = t * t * pointer.active;

              // Subtle magnetic push away from the cursor
              if (dist > 0.5) {
                const push = hoverInfluence * 4.5;
                drawX += (dx / dist) * push;
                drawY += (dy / dist) * push;
              }
            }
          }

          // Only render dots that are visible either from top-center mask or hover
          const alpha = Math.min(0.95, baseAlpha + hoverInfluence * 0.72);
          if (alpha <= 0.012) continue;

          // Color shifts from white (255,255,255) to glowing gold (250,204,21)
          const r = Math.round(255 + (250 - 255) * hoverInfluence);
          const g = Math.round(255 + (204 - 255) * hoverInfluence);
          const b = Math.round(255 + (21 - 255) * hoverInfluence);
          const radius = BASE_RADIUS + hoverInfluence * 1.35;

          if (hoverInfluence > 0.25) {
            ctx.beginPath();
            ctx.arc(drawX, drawY, radius * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(250, 204, 21, ${hoverInfluence * 0.16})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.fill();
        }
      }
    };

    const tick = () => {
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      pointer.active += (pointer.targetActive - pointer.active) * 0.12;

      draw();

      const stillMoving =
        Math.abs(pointer.targetX - pointer.x) > 0.2 ||
        Math.abs(pointer.targetY - pointer.y) > 0.2 ||
        Math.abs(pointer.targetActive - pointer.active) > 0.005;

      if (stillMoving || pointer.targetActive > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && !reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active < 0.02) {
        pointer.x = nx;
        pointer.y = ny;
      }
      pointer.targetX = nx;
      pointer.targetY = ny;
      pointer.targetActive = 1;
      startLoop();
    };

    const onPointerLeave = () => {
      pointer.targetActive = 0;
      startLoop();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    return () => {
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
