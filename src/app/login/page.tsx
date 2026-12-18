"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      window.dispatchEvent(new Event("jaiseho:cart-updated"));
      router.push(data.user?.role === "admin" ? "/admin" : "/account");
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
          Sign In
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Access your orders, saved addresses, and wishlist.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-900">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="login-pass" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Password
            </label>
            <input
              id="login-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--color-plum)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-[var(--color-muted)]">
          <Link href="/forgot-password" className="hover:text-[var(--color-plum)] hover:underline">
            Forgot password?
          </Link>
          <Link href="/register" className="font-semibold text-[var(--color-plum)] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
