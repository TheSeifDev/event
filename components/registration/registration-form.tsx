"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

interface RegisterResponse {
  message?: string;
  error?: string;
  alreadyRegistered?: boolean;
  emailSent?: boolean;
  ticket?: { id: string; token: string; status: string };
}

export interface PublicTicketType {
  id: string;
  name: string;
  quota: number;
  sold: number;
  remaining: number;
  soldOut: boolean;
}

const fieldClass =
  "w-full rounded-xl border border-navy/15 px-4 py-3 text-navy outline-none focus:border-navy focus:ring-2 focus:ring-gold/30";

export function RegistrationForm({
  slug,
  ticketTypes = [],
}: {
  slug: string;
  ticketTypes?: PublicTicketType[];
}) {
  const availableTypes = ticketTypes.filter((type) => !type.soldOut);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ticketTypeId, setTicketTypeId] = useState(
    () => availableTypes[0]?.id ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RegisterResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/e/${slug}/register`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          ...(ticketTypeId ? { ticketTypeId } : {}),
        }),
      });

      const data: RegisterResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      if (!data.ticket?.token) {
        throw new Error("Ticket information was not returned.");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (result?.ticket) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-green/15 text-3xl text-brand-green">
          ✓
        </div>
        <h2 className="text-2xl font-bold text-navy">
          {result.alreadyRegistered
            ? "You are already registered"
            : "Registration successful"}
        </h2>
        <p className="mt-3 text-sm text-navy/70">
          {result.emailSent
            ? "We emailed you the ticket link. Keep it for the door."
            : "Your seat is reserved, but the email did not go through. Use the button below to open your ticket."}
        </p>
        <Link
          href={`/t/${result.ticket.token}`}
          className="mt-6 inline-block w-full rounded-xl bg-navy px-5 py-3.5 font-semibold text-white transition hover:bg-navy/90"
        >
          View my ticket
        </Link>
      </div>
    );
  }

  if (ticketTypes.length > 0 && availableTypes.length === 0) {
    return (
      <div className="py-6 text-center">
        <h2 className="text-2xl font-bold text-navy">All ticket types are sold out</h2>
        <p className="mt-3 text-sm text-navy/70">
          Every ticket type for this event has reached its quota.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {ticketTypes.length > 0 ? (
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-navy">
            Ticket Type
          </legend>
          <div className="space-y-2">
            {ticketTypes.map((type) => (
              <label
                key={type.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                  ticketTypeId === type.id
                    ? "border-navy bg-paper"
                    : "border-navy/15 bg-white"
                } ${type.soldOut ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <input
                  type="radio"
                  name="ticketTypeId"
                  value={type.id}
                  checked={ticketTypeId === type.id}
                  onChange={() => setTicketTypeId(type.id)}
                  disabled={type.soldOut}
                  required
                  className="mt-0.5 h-4 w-4 accent-navy"
                />
                <span className="flex-1">
                  <span className="block font-semibold text-navy">{type.name}</span>
                  <span className="block text-xs text-navy/60">
                    {type.soldOut ? "Sold out" : `${type.remaining} left`}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Full Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          required
          maxLength={120}
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Email Address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@email.com"
          required
          maxLength={254}
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter your phone number"
          required
          minLength={6}
          maxLength={24}
          className={fieldClass}
        />
      </div>

      {error ? (
        <p className="rounded-lg bg-brand-red/10 p-3 text-sm text-brand-red">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-navy px-5 py-3.5 font-semibold text-white transition hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Registering…" : "Complete Registration"}
      </button>

      <p className="text-center text-xs text-navy/50">
        Please make sure your information is correct.
      </p>
    </form>
  );
}
