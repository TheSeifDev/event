"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { SplitHeading } from "@/components/motion/split-heading";
import { gsap, registerMotion } from "@/lib/motion/register";
import { HeroDots } from "./hero-dots";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotion();
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const section = sectionRef.current;
        if (!section) return;

        const items = section.querySelectorAll("[data-header-anim]");
        const entrance = gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          delay: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });

        let parallax: gsap.core.Tween | null = null;
        if (glowRef.current) {
          parallax = gsap.to(glowRef.current, {
            y: 60,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        return () => {
          entrance.kill();
          parallax?.kill();
        };
      });

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mt-[4.5rem] overflow-hidden bg-navy text-white"
    >
      <HeroDots containerRef={sectionRef} />
      <div
        aria-hidden="true"
        className="home-grain pointer-events-none absolute inset-0 opacity-10"
      />
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-5 pt-32 pb-20 md:pt-40 md:pb-28 lg:px-8">
        <p
          data-header-anim
          className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-3.5 py-1 text-xs font-semibold tracking-widest text-gold uppercase"
        >
          {eyebrow}
        </p>
        <SplitHeading
          as="h1"
          className="mt-5 max-w-4xl text-4xl leading-[1.04] font-black tracking-tight text-balance sm:text-5xl lg:text-6xl"
        >
          {title}
        </SplitHeading>
        <p
          data-header-anim
          className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl"
        >
          {description}
        </p>
        {children ? (
          <div data-header-anim className="mt-9">
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
