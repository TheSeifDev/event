"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface OrganizationOption {
  slug: string;
  name: string;
}

interface LoginResponse {
  error?: string;
  code?: string;
  organizations?: OrganizationOption[];
}

const fieldClass =
  "w-full rounded-xl border border-navy/15 px-4 py-3 text-navy outline-none focus:border-navy focus:ring-2 focus:ring-gold/30";

/** Where the proxy sent us from, if it is a safe local path. */
function nextPath(): string {
  const raw = new URLSearchParams(window.location.search).get("next");
  return raw && raw.startsWith("/") && !raw.startsWith("//")
    ? raw
    : "/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(nextOrgSlug: string) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(nextOrgSlug ? { orgSlug: nextOrgSlug } : {}),
        }),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        if (data.code === "ORGANIZATION_REQUIRED" && data.organizations) {
          setOrganizations(data.organizations);
          setError("");
          return;
        }
        throw new Error(data.error || "Sign in failed.");
      }

      router.push(nextPath());
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submit(orgSlug);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Work Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@organization.com"
          required
          maxLength={254}
          autoComplete="email"
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          required
          minLength={8}
          maxLength={200}
          autoComplete="current-password"
          className={fieldClass}
        />
      </div>

      {organizations.length > 0 ? (
        <div>
          <p className="mb-2 text-sm font-semibold text-navy">
            This email belongs to more than one organization
          </p>
          <div className="space-y-2">
            {organizations.map((org) => (
              <button
                key={org.slug}
                type="button"
                disabled={loading}
                onClick={() => {
                  setOrgSlug(org.slug);
                  void submit(org.slug);
                }}
                className="w-full rounded-xl border border-navy/15 px-4 py-3 text-left font-medium text-navy transition hover:border-gold hover:bg-gold/10 disabled:opacity-60"
              >
                {org.name}
                <span className="block text-xs text-navy/50">/{org.slug}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-lg bg-brand-red/10 p-3 text-sm text-brand-red">
          {error}
        </p>
      ) : null}

      {organizations.length === 0 ? (
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy px-5 py-3.5 font-semibold text-white transition hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      ) : null}
    </form>
  );
}
