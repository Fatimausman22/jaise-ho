"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FaqRecord, SizeChartRecord } from "@/lib/db/queries";

export function AdminContentClient({
  faqs,
  sizeCharts,
}: {
  faqs: FaqRecord[];
  sizeCharts: SizeChartRecord[];
}) {
  const router = useRouter();
  const [faqForm, setFaqForm] = useState({
    category: "Sizing & Fit",
    question: "",
    answer: "",
    keywords: "",
  });
  const [rowForm, setRowForm] = useState({
    sizeChartId: sizeCharts[0]?.id || "",
    sizeLabel: "JH-35",
    chestIn: 35,
    waistIn: 34,
    hipIn: 37,
    shoulderIn: 22.5,
    sleeveIn: 25,
    lengthIn: 35,
    notes: "Extended relaxed cut",
  });
  const [msg, setMsg] = useState<string | null>(null);

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...faqForm, isPublished: true }),
    });
    if (res.ok) {
      setFaqForm({ category: "Sizing & Fit", question: "", answer: "", keywords: "" });
      setMsg("FAQ added to live knowledge base and AI assistant.");
      router.refresh();
    }
  }

  async function deleteFaq(id: string) {
    await fetch(`/api/admin/faqs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    router.refresh();
  }

  async function addSizeRow(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/size-charts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...rowForm,
        chestIn: Number(rowForm.chestIn),
        waistIn: Number(rowForm.waistIn),
        hipIn: Number(rowForm.hipIn),
        shoulderIn: Number(rowForm.shoulderIn),
        sleeveIn: Number(rowForm.sleeveIn),
        lengthIn: Number(rowForm.lengthIn),
      }),
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error || "Could not add row.");
    else {
      setMsg("Size row added (23\"+ chest validated).");
      router.refresh();
    }
  }

  async function confirmConvention(chart: SizeChartRecord, method: "finished_garment" | "body") {
    await fetch("/api/admin/size-charts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chartId: chart.id,
        measurementMethod: method,
        conventionConfirmed: true,
      }),
    });
    setMsg(`Confirmed measurement convention for ${chart.name}.`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        FAQs, AI Knowledge Base &amp; Size Charts
      </h1>

      {msg && <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{msg}</div>}

      {/* Size Charts Section */}
      <section className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
          Size Charts (23″ Chest Onwards)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {sizeCharts.map((c) => (
            <div key={c.id} className="rounded-xl border border-[var(--color-border)] p-4">
              <p className="font-semibold text-[var(--color-plum)]">{c.name}</p>
              <p className="text-xs text-[var(--color-muted)]">
                Method: <strong>{c.measurement_method}</strong> · {c.rows.length} rows ·{" "}
                {c.convention_confirmed ? "Confirmed ✓" : "Pending owner confirmation"}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => confirmConvention(c, "finished_garment")}
                  className="rounded-full border border-[var(--color-plum)] px-3 py-1 text-xs font-semibold text-[var(--color-plum)]"
                >
                  Confirm Finished-Garment
                </button>
                <button
                  type="button"
                  onClick={() => confirmConvention(c, "body")}
                  className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold"
                >
                  Switch to Body Measurements
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={addSizeRow} className="grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-4">
          <select value={rowForm.sizeChartId} onChange={(e) => setRowForm({ ...rowForm, sizeChartId: e.target.value })} className="rounded-xl border px-3 py-2 text-xs sm:col-span-2">
            {sizeCharts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="Size Label (e.g. JH-35)" value={rowForm.sizeLabel} onChange={(e) => setRowForm({ ...rowForm, sizeLabel: e.target.value })} className="rounded-xl border px-3 py-2 text-xs" />
          <input required type="number" step="0.5" min={23} placeholder="Chest (in, ≥23)" value={rowForm.chestIn} onChange={(e) => setRowForm({ ...rowForm, chestIn: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-xs" />
          <input type="number" step="0.5" placeholder="Waist (in)" value={rowForm.waistIn} onChange={(e) => setRowForm({ ...rowForm, waistIn: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-xs" />
          <input type="number" step="0.5" placeholder="Hip (in)" value={rowForm.hipIn} onChange={(e) => setRowForm({ ...rowForm, hipIn: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-xs" />
          <input type="number" step="0.5" placeholder="Length (in)" value={rowForm.lengthIn} onChange={(e) => setRowForm({ ...rowForm, lengthIn: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-xs" />
          <button type="submit" className="rounded-full bg-[var(--color-plum)] px-4 py-2 text-xs font-semibold text-white">
            + Add Size Row
          </button>
        </form>
      </section>

      {/* FAQs / AI Support Knowledge */}
      <section className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
          FAQs &amp; Support Assistant Knowledge ({faqs.length})
        </h2>

        <form onSubmit={addFaq} className="grid gap-3 rounded-xl bg-[var(--color-ivory)] p-4 sm:grid-cols-2">
          <input required placeholder="Category (e.g. Sizing & Fit)" value={faqForm.category} onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
          <input placeholder="Search keywords (space separated)" value={faqForm.keywords} onChange={(e) => setFaqForm({ ...faqForm, keywords: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs" />
          <input required placeholder="Question *" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs sm:col-span-2" />
          <textarea required rows={2} placeholder="Verified Answer *" value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} className="rounded-xl border bg-white px-3 py-2 text-xs sm:col-span-2" />
          <button type="submit" className="w-fit rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white">
            + Add FAQ Entry
          </button>
        </form>

        <div className="divide-y divide-[var(--color-border)]">
          {faqs.map((f) => (
            <div key={f.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-xs font-semibold text-[var(--color-terracotta)]">{f.category}</p>
                <p className="font-semibold text-[var(--color-charcoal)]">{f.question}</p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteFaq(f.id)}
                className="shrink-0 text-xs font-semibold text-red-700 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
