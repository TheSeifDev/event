"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";

interface RegistrationResponse {
  message?: string;
  error?: string;
  ticket?: {
    id: string;
    token: string;
    status: string;
  };
}

function RegistrationForm() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticketToken, setTicketToken] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setTicketToken("");

    try {
      const response = await fetch(`/api/e/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendee: { name, email, phone },
          answers: {},
        }),
      });

      const data: RegistrationResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      if (!data.ticket?.token) {
        throw new Error("Ticket information was not returned.");
      }

      setTicketToken(data.ticket.token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-xl">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-600">
            Event Registration
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Reserve Your Spot
          </h1>
          <p className="mt-3 text-slate-500">
            Fill in your information to register for this event.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {ticketToken ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                ✓
              </div>
              <h2 className="text-2xl font-bold text-slate-900">
                Registration Successful!
              </h2>
              <p className="mt-3 text-slate-500">
                Your registration has been received.
              </p>
              <div className="mt-6 rounded-xl bg-violet-50 p-4 text-left">
                <p className="text-sm font-semibold text-violet-700">
                  Your ticket token
                </p>
                <p className="mt-2 break-all font-mono text-sm text-slate-700">
                  {ticketToken}
                </p>
              </div>
              <p className="mt-5 text-sm text-slate-500">
                Keep this token safe. The ticket page will be added later.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50/60 p-4">
                <p className="text-sm font-semibold text-violet-800">
                  Additional Questions
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Event-specific questions will appear here once their format is defined.
                </p>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-violet-600 px-5 py-3.5 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Registering..." : "Complete Registration"}
              </button>

              <p className="text-center text-xs text-slate-400">
                Please make sure your information is correct.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function RegistrationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p>Loading registration form...</p>
        </main>
      }
    >
      <RegistrationForm />
    </Suspense>
  );
}
