import type { Metadata } from "next";
import { ContactExperience } from "@/components/landing/contact-experience";
import { ContactForm } from "@/components/landing/contact-form";

export const metadata: Metadata = {
  title: "Contact — Tazkara",
  description:
    "Questions about an event, door scanning or running Tazkara for your organisation? Send the team a message.",
};

export default function ContactPage() {
  return (
    <ContactExperience>
      <ContactForm />
    </ContactExperience>
  );
}
