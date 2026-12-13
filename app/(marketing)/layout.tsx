import type { ReactNode } from "react";
import { Footer } from "@/components/landing/footer";
import { Nav } from "@/components/landing/nav";
import { MotionProvider } from "@/components/motion/motion-provider";
import { PageTransition } from "@/components/motion/page-transition";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <PageTransition />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold focus:text-navy"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </MotionProvider>
  );
}
