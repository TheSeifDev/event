"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CircleCheckBig, LoaderCircle } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded-xl border-2 border-navy/15 bg-paper px-4 py-3 text-base text-navy placeholder:text-navy/40 focus:border-gold focus:outline-none";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        throw new Error(
          body?.error ?? "Could not send your message. Please try again.",
        );
      }
      form.reset();
      setStatus("sent");
    } catch (caught) {
      setStatus("error");
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not send your message. Please try again.",
      );
    }
  }

  if (status === "sent") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-3xl border border-brand-green/30 bg-brand-green/10 p-8"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-navy">
          <CircleCheckBig className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-navy">Message sent</h2>
          <p className="mt-2 text-navy/60">
            Thanks for reaching out. We will reply to the address you left.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="inline-flex h-11 items-center rounded-full border border-navy/15 px-5 text-sm font-semibold text-navy transition hover:bg-navy/5"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate={false} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-semibold text-navy">
            Your name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            placeholder="Layla Hassan"
            className={`mt-2 ${inputClass}`}
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="text-sm font-semibold text-navy"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            placeholder="you@example.com"
            aria-describedby={error ? "contact-error" : undefined}
            className={`mt-2 ${inputClass}`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="text-sm font-semibold text-navy"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          placeholder="Tell us about your event or your question."
          aria-describedby={error ? "contact-error" : undefined}
          className={`mt-2 resize-y ${inputClass}`}
        />
      </div>

      {error ? (
        <p id="contact-error" role="alert" className="text-sm font-medium text-brand-red">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-navy transition hover:bg-gold/90 disabled:cursor-wait disabled:opacity-70"
        >
          {status === "sending" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-xs text-navy/50">
          We use your message only to reply to you.
        </p>
      </div>
    </form>
  );
}
