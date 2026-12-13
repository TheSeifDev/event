import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/landing/page-header";
import { ContactForm } from "@/components/landing/contact-form";

export const metadata: Metadata = {
  title: "Contact — Tazkara",
  description:
    "Questions about an event, door scanning or running Tazkara for your organisation? Send the team a message.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you are planning."
        description="Questions about an event, door scanning or running Tazkara for your organisation — send a message and we will reply by email."
      />

      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1.4fr_1fr] lg:px-8">
          <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-8">
            <ContactForm />
          </div>

          <aside className="flex flex-col gap-5">
            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="text-lg font-semibold text-navy">
                Helpful details to include
              </h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-navy/60">
                <li>The event name and date, if your question is about one.</li>
                <li>The email address you want the reply sent to.</li>
                <li>What you have already tried, if something went wrong.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-navy p-6 text-white">
              <h2 className="text-lg font-semibold">Already registered?</h2>
              <p className="mt-2 text-sm text-white/70">
                Attendees do not need an account. Your QR ticket is in the
                email you received after registering.
              </p>
              <Link
                href="/how-it-works"
                className="mt-4 inline-flex text-sm font-semibold text-gold transition hover:text-gold/80"
              >
                See how registration works
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
