"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CategoryRecord, SizeChartRecord } from "@/lib/db/queries";

export function AdminNewProductForm({
  categories,
  sizeCharts,
}: {
  categories: CategoryRecord[];
  sizeCharts: SizeChartRecord[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    description: "",
    gender: "women" as "women" | "men" | "unisex",
    categoryId: categories[0]?.id || "",
    productType: "Kurta",
    pricePKR: 3499,
    compareAtPKR: "",
    fabric: "100% Breathable Cotton",
    careInstructions: "Gentle cold wash. Line dry in shade.",
    fitNotes: "Relaxed modern fit with generous chest and shoulder ease.",
    sizeChartId: sizeCharts[0]?.id || "",
    collaborationCredit: "",
    imageUrl: "/images/editorial/cat-western.jpg",
    imageAlt: "Jaise Ho garment photo",
    isDemo: false,
  });
  const [variants, setVariants] = useState([
    { sku: `JH-NEW-${Date.now().toString().slice(-4)}-23`, sizeLabel: "JH-23", colorName: "Deep Plum", colorHex: "#512D45", stockQty: 10 },
    { sku: `JH-NEW-${Date.now().toString().slice(-4)}-27`, sizeLabel: "JH-27", colorName: "Deep Plum", colorHex: "#512D45", stockQty: 10 },
  ]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Upload failed.");
      else setForm((prev) => ({ ...prev, imageUrl: data.fileUrl }));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          pricePKR: Number(form.pricePKR),
          compareAtPKR: form.compareAtPKR ? Number(form.compareAtPKR) : null,
          variants: variants.map((v) => ({ ...v, stockQty: Number(v.stockQty) })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create product.");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Add New Product
      </h1>

      {error && <div className="rounded-xl bg-red-50 p-3 text-red-900">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Product Name *</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Collection *</label>
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "women" | "men" | "unisex" })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
            <option value="women">Women</option>
            <option value="men">Men</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Category *</label>
          <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Product Type *</label>
          <input required value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Size Chart (23″+)</label>
          <select value={form.sizeChartId} onChange={(e) => setForm({ ...form, sizeChartId: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
            {sizeCharts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Price (PKR) *</label>
          <input type="number" required min={1} value={form.pricePKR} onChange={(e) => setForm({ ...form, pricePKR: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Compare-at Price (PKR, optional)</label>
          <input type="number" min={1} value={form.compareAtPKR} onChange={(e) => setForm({ ...form, compareAtPKR: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Description *</label>
          <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Fabric *</label>
          <input required value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Care Instructions *</label>
          <input required value={form.careInstructions} onChange={(e) => setForm({ ...form, careInstructions: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Fit Notes *</label>
          <input required value={form.fitNotes} onChange={(e) => setForm({ ...form, fitNotes: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Collaboration Credit (Optional)</label>
          <input placeholder="Designed in collaboration with..." value={form.collaborationCredit} onChange={(e) => setForm({ ...form, collaborationCredit: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Upload Product Image (JPG/PNG/WebP)</label>
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageUpload} className="mt-1 w-full text-xs" />
          {uploading && <p className="text-xs text-[var(--color-muted)]">Uploading...</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Image URL *</label>
          <input required value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
        </div>
      </div>

      {/* Variants */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Variants (Size, Colour, SKU, Stock)</h2>
          <button
            type="button"
            onClick={() =>
              setVariants((v) => [
                ...v,
                { sku: `JH-VAR-${Date.now().toString().slice(-4)}-${v.length + 1}`, sizeLabel: "JH-29", colorName: "Deep Plum", colorHex: "#512D45", stockQty: 5 },
              ])
            }
            className="rounded-full border border-[var(--color-plum)] px-3 py-1 text-xs font-semibold text-[var(--color-plum)]"
          >
            + Add Variant
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {variants.map((v, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-5">
              <input placeholder="SKU" value={v.sku} onChange={(e) => setVariants((arr) => arr.map((x, i) => i === idx ? { ...x, sku: e.target.value } : x))} className="rounded-lg border px-2 py-1.5 text-xs" />
              <input placeholder="Size (JH-23)" value={v.sizeLabel} onChange={(e) => setVariants((arr) => arr.map((x, i) => i === idx ? { ...x, sizeLabel: e.target.value } : x))} className="rounded-lg border px-2 py-1.5 text-xs" />
              <input placeholder="Colour" value={v.colorName} onChange={(e) => setVariants((arr) => arr.map((x, i) => i === idx ? { ...x, colorName: e.target.value } : x))} className="rounded-lg border px-2 py-1.5 text-xs" />
              <input type="color" value={v.colorHex} onChange={(e) => setVariants((arr) => arr.map((x, i) => i === idx ? { ...x, colorHex: e.target.value } : x))} className="h-8 w-full rounded border" />
              <input type="number" min={0} placeholder="Stock" value={v.stockQty} onChange={(e) => setVariants((arr) => arr.map((x, i) => i === idx ? { ...x, stockQty: Number(e.target.value) } : x))} className="rounded-lg border px-2 py-1.5 text-xs" />
            </div>
          ))}
        </div>
      </div>

      <button type="submit" disabled={saving} className="rounded-full bg-[var(--color-plum)] px-7 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]">
        {saving ? "Creating..." : "Create Product"}
      </button>
    </form>
  );
}
