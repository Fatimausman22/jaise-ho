"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      window.dispatchEvent(new Event("jaiseho:cart-updated"));
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-8 shadow-sm">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
          Create Account
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Save your delivery addresses, track orders, and build your wishlist.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-900">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Email *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Phone (Optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              placeholder="0300-1234567"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Password (8+ characters) *
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--color-terracotta)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-terracotta-dark)] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--color-muted)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--color-plum)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
