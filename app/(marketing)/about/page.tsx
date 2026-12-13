import type { Metadata } from "next";
import { AboutExperience } from "@/components/landing/about-experience";
import { CtaBand } from "@/components/landing/cta-band";

export const metadata: Metadata = {
  title: "About — Tazkara",
  description:
    "Tazkara is an events platform built around one guarantee: every ticket scans in once and out once, with the dashboard and the door always in sync.",
};

export default function AboutPage() {
  return (
    <>
      <AboutExperience />
      <CtaBand />
    </>
  );
}
