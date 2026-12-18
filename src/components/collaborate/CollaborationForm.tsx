"use client";

import { useState } from "react";

export function CollaborationForm() {
  const [form, setForm] = useState({
    applicantName: "",
    email: "",
    phone: "",
    brandName: "",
    collaborationType: "independent_designer",
    ideaTitle: "",
    description: "",
    targetCategory: "Women's Western Wear",
    portfolioUrl: "",
    rightsConsent: false,
    contactConsent: false,
  });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (file) fd.append("attachment", file);

      const res = await fetch("/api/collaborations", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", msg: data.error || "Submission failed." });
      } else {
        setResult({ type: "ok", msg: data.message });
        setForm({
          applicantName: "",
          email: "",
          phone: "",
          brandName: "",
          collaborationType: "independent_designer",
          ideaTitle: "",
          description: "",
          targetCategory: "Women's Western Wear",
          portfolioUrl: "",
          rightsConsent: false,
          contactConsent: false,
        });
        setFile(null);
      }
    } catch {
      setResult({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="col-name" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Your Name *
          </label>
          <input
            id="col-name"
            type="text"
            required
            value={form.applicantName}
            onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
          />
        </div>
        <div>
          <label htmlFor="col-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Email *
          </label>
          <input
            id="col-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="col-phone" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Phone / WhatsApp (Optional)
          </label>
          <input
            id="col-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
          />
        </div>
        <div>
          <label htmlFor="col-brand" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Brand / Studio Name (Optional)
          </label>
          <input
            id="col-brand"
            type="text"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="col-type" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Collaboration Type *
          </label>
          <select
            id="col-type"
            value={form.collaborationType}
            onChange={(e) => setForm({ ...form, collaborationType: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5"
          >
            <option value="brand_partnership">Brand Partnership</option>
            <option value="independent_designer">Independent Designer / Individual Idea</option>
            <option value="artist_illustrator">Artist / Illustrator / Print Designer</option>
            <option value="creator_influencer">Creator / Influencer</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="col-cat" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Target Collection / Category *
          </label>
          <select
            id="col-cat"
            value={form.targetCategory}
            onChange={(e) => setForm({ ...form, targetCategory: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5"
          >
            <option value="Women's Western Wear">Women&apos;s Western Wear</option>
            <option value="Men's Western Wear">Men&apos;s Western Wear</option>
            <option value="Women's Festive Wear">Women&apos;s Festive Wear</option>
            <option value="Men's Festive Wear">Men&apos;s Festive Wear</option>
            <option value="Unisex / Capsule Collection">Unisex / Capsule Collection</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="col-title" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Idea / Design Title *
        </label>
        <input
          id="col-title"
          type="text"
          required
          value={form.ideaTitle}
          onChange={(e) => setForm({ ...form, ideaTitle: e.target.value })}
          placeholder="e.g. Hand-Block Printed Festive Capsule for Extended Sizes"
          className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
        />
      </div>

      <div>
        <label htmlFor="col-desc" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Concept &amp; Design Description *
        </label>
        <textarea
          id="col-desc"
          rows={5}
          required
          minLength={20}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Tell us about the silhouette, fabric inspiration, or collaboration vision..."
          className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="col-port" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Portfolio / Social Link (Optional)
          </label>
          <input
            id="col-port"
            type="url"
            placeholder="https://instagram.com/..."
            value={form.portfolioUrl}
            onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
          />
        </div>
        <div>
          <label htmlFor="col-file" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Optional Sketch / Lookbook (JPG, PNG, WebP, PDF · max 5 MB)
          </label>
          <input
            id="col-file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl bg-[var(--color-ivory)] p-4 text-xs text-[var(--color-charcoal)]">
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={form.rightsConsent}
            onChange={(e) => setForm({ ...form, rightsConsent: e.target.checked })}
            className="mt-0.5 rounded accent-[var(--color-plum)]"
          />
          <span>
            I confirm that this submission is my original work or that I hold the rights to submit it. I understand submitting does not transfer ownership to Jaise Ho; written licensing and attribution terms will be signed before any production. *
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={form.contactConsent}
            onChange={(e) => setForm({ ...form, contactConsent: e.target.checked })}
            className="mt-0.5 rounded accent-[var(--color-plum)]"
          />
          <span>
            I consent to Jaise Ho storing this submission privately and contacting me regarding my proposal. *
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-[var(--color-terracotta)] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Collaboration Proposal"}
      </button>

      {result && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            result.type === "ok"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-red-50 text-red-900"
          }`}
        >
          {result.msg}
        </div>
      )}
    </form>
  );
}
