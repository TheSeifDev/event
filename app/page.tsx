import type { Metadata } from "next";
import { Nav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { CtaBand } from "@/components/landing/cta-band";
import { Footer } from "@/components/landing/footer";
import { MotionProvider } from "@/components/motion/motion-provider";
import { PageTransition } from "@/components/motion/page-transition";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

const title = "Tazkara — Event registration, QR tickets and door scanning";
const description =
  "Tazkara is the events platform for organisers: create an event, share a public registration link, email QR tickets to attendees, scan guests in and out at the door and watch live stats with CSV export.";

export const metadata: Metadata = {
  title,
  description,
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Tazkara",
    ...(siteUrl ? { url: siteUrl } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function Home() {
  return (
    <MotionProvider>
      <PageTransition />
      <Nav />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
        <CtaBand />
      </main>
      <Footer />
    </MotionProvider>
  );
}
