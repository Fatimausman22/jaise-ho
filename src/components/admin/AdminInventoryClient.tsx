"use client";

import { useState } from "react";

interface VariantRow {
  id: string;
  sku: string;
  product_name: string;
  size_label: string;
  color_name: string;
  stock_qty: number;
}

export function AdminInventoryClient({ initialVariants }: { initialVariants: VariantRow[] }) {
  const [rows, setRows] = useState(initialVariants);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function saveStock(id: string, stockQty: number) {
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: id, stockQty }),
    });
    if (res.ok) {
      setSavedId(id);
      setTimeout(() => setSavedId(null), 1500);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Inventory Management
      </h1>
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-xs uppercase text-[var(--color-muted)]">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Variant</th>
              <th className="px-4 py-3">Stock Qty</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {rows.map((r) => (
              <tr key={r.id} className={r.stock_qty <= 3 ? "bg-amber-50/50" : ""}>
                <td className="px-4 py-2.5 font-mono text-xs">{r.sku}</td>
                <td className="px-4 py-2.5 font-medium">{r.product_name}</td>
                <td className="px-4 py-2.5 text-xs">{r.size_label} · {r.color_name}</td>
                <td className="px-4 py-2.5">
                  <input
                    type="number"
                    min={0}
                    value={r.stock_qty}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, stock_qty: val } : x)));
                    }}
                    className="w-24 rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs"
                  />
                </td>
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => saveStock(r.id, r.stock_qty)}
                    className="rounded-full bg-[var(--color-plum)] px-3.5 py-1 text-xs font-semibold text-white"
                  >
                    {savedId === r.id ? "Saved ✓" : "Save"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
