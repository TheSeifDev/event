import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MailCheck } from "lucide-react";
import { PageHeader } from "@/components/landing/page-header";
import { ContactForm } from "@/components/landing/contact-form";
import { StaggerGrid, TiltCard } from "@/components/motion/awwwards";

export const metadata: Metadata = {
  title: "Contact — Tazkara",
  description:
    "Questions about an event, door scanning or running Tazkara for your organisation? Send the team a message.",
};

const TOPICS = ["Custom Enterprise", "Multi-gate Events", "Door Support"];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you are planning."
        description="Questions about an event, door scanning or running Tazkara for your organisation — send a message and we will reply by email."
      >
        <div className="flex flex-wrap gap-2.5">
          {TOPICS.map((topic) => (
            <span
              key={topic}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/80"
            >
              {topic}
            </span>
          ))}
        </div>
      </PageHeader>

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <StaggerGrid className="grid gap-10 lg:grid-cols-[1.45fr_1fr]">
            <div
              data-stagger-item
              className="relative overflow-hidden rounded-3xl border border-navy/10 border-t-4 border-t-gold bg-white p-6 shadow-2xl shadow-navy/10 sm:p-9"
            >
              <div className="mb-6 flex items-center justify-between gap-3 border-b border-navy/10 pb-5">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-brand-red uppercase">
                    Direct message
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-navy">
                    Send us a note
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold text-navy/70">
                  <MailCheck className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
                  Reply by email
                </span>
              </div>
              <ContactForm />
            </div>

            <aside className="flex flex-col gap-5">
              <div data-stagger-item>
                <TiltCard maxTilt={4} className="rounded-3xl">
                  <div className="rounded-3xl border border-navy/10 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg hover:shadow-navy/10">
                    <p className="font-mono text-xs font-bold text-brand-red">
                      01
                    </p>
                    <h2 className="mt-2 text-lg font-bold text-navy">
                      Helpful details to include
                    </h2>
                    <ul className="mt-3 flex flex-col gap-2.5 text-sm text-navy/65">
                      <li>
                        The event name and date, if your question is about one.
                      </li>
                      <li>The email address you want the reply sent to.</li>
                      <li>
                        What you have already tried, if something went wrong.
                      </li>
                    </ul>
                  </div>
                </TiltCard>
              </div>

              <div data-stagger-item>
                <TiltCard
                  maxTilt={4}
                  className="rounded-3xl"
                  glowColor="rgba(234, 179, 8, 0.22)"
                >
                  <div className="relative overflow-hidden rounded-3xl border border-navy/10 bg-navy p-7 text-white shadow-xl shadow-navy/15">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-12 h-36 w-36 rounded-full bg-gold/15 blur-2xl"
                    />
                    <p className="relative font-mono text-xs font-bold text-gold">
                      02
                    </p>
                    <h2 className="relative mt-2 text-lg font-bold">
                      Already registered?
                    </h2>
                    <p className="relative mt-2 text-sm text-white/70">
                      Attendees do not need an account. Your QR ticket is in the
                      email you received after registering.
                    </p>
                    <Link
                      href="/how-it-works"
                      className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition hover:text-gold/80"
                    >
                      See how registration works
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </TiltCard>
              </div>
            </aside>
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}
