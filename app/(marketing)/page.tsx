import type { Metadata } from "next";
import { CapabilitiesMarquee } from "@/components/landing/capabilities-marquee";
import { DoorMoment } from "@/components/landing/door-moment";
import { Facts } from "@/components/landing/facts";
import { Hero } from "@/components/landing/hero";
import { HomeCta } from "@/components/landing/home-cta";
import { HomePricing } from "@/components/landing/home-pricing";
import { Journey } from "@/components/landing/journey";
import { Problem } from "@/components/landing/problem";
import { Teasers } from "@/components/landing/teasers";
import { ScrollProgress } from "@/components/motion/scroll-progress";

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
    <>
      <ScrollProgress />
      <Hero />
      <CapabilitiesMarquee />
      <Problem />
      <Journey />
      <Facts />
      <DoorMoment />
      <Teasers />
      <HomePricing />
      <HomeCta />
    </>
  );
}
