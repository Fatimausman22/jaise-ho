"use client";

import { useState } from "react";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", msg: data.error || "Could not send message." });
      } else {
        setResult({ type: "ok", msg: data.message });
        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch {
      setResult({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Full Name *
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Email *
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-phone" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Phone / WhatsApp (Optional)
          </label>
          <input
            id="c-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="03XX-XXXXXXX"
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="c-subject" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Subject *
          </label>
          <input
            id="c-subject"
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Sizing help, order question, exchange..."
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/40 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Message *
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/40 px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-[var(--color-plum)] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-plum-dark)] disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send Message"}
      </button>

      {result && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            result.type === "ok"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-red-50 text-red-900"
          }`}
        >
          {result.msg}
        </p>
      )}
    </form>
  );
}
