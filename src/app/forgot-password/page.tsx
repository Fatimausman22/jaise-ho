"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || "Could not process request.");
      else setMsg(data.message);
    } catch {
      setErr("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-8 shadow-sm">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
          Reset Password
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Enter the email associated with your Jaise Ho account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--color-plum)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
          >
            {loading ? "Requesting..." : "Request Reset"}
          </button>
        </form>

        {msg && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">{msg}</p>}
        {err && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-900">{err}</p>}

        <p className="mt-5 text-center text-xs">
          <Link href="/login" className="font-semibold text-[var(--color-plum)] hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
