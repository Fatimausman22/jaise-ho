"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPKR } from "@/lib/utils";
import type { ProductWithRelations } from "@/lib/db/queries";

export function AdminProductsClient({ initialProducts }: { initialProducts: ProductWithRelations[] }) {
  const [products, setProducts] = useState(initialProducts);

  async function toggleField(id: string, field: "isPublished" | "isFeatured" | "isBestseller", current: number) {
    const next = !Boolean(current);
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, [field]: next }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                is_published: field === "isPublished" ? (next ? 1 : 0) : p.is_published,
                is_featured: field === "isFeatured" ? (next ? 1 : 0) : p.is_featured,
                is_bestseller: field === "isBestseller" ? (next ? 1 : 0) : p.is_bestseller,
              }
            : p
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
          Products ({products.length})
        </h1>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-[var(--color-terracotta)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--color-terracotta-dark)]"
        >
          + New Product
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-xs uppercase text-[var(--color-muted)]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Flags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <Link href={`/product/${p.slug}`} className="font-semibold text-[var(--color-plum)] hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-xs text-[var(--color-muted)] capitalize">
                    {p.gender} · {p.category_name} · {p.variants.length} variants
                  </p>
                </td>
                <td className="px-4 py-3 font-semibold">{formatPKR(p.price_paisa)}</td>
                <td className="px-4 py-3">{p.total_stock}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleField(p.id, "isPublished", p.is_published)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      p.is_published ? "bg-emerald-100 text-emerald-900" : "bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    {p.is_published ? "Published" : "Archived"}
                  </button>
                </td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    type="button"
                    onClick={() => toggleField(p.id, "isFeatured", p.is_featured)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.is_featured ? "bg-[var(--color-plum)] text-white" : "border border-[var(--color-border)]"
                    }`}
                  >
                    Featured
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleField(p.id, "isBestseller", p.is_bestseller)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.is_bestseller ? "bg-[var(--color-terracotta)] text-white" : "border border-[var(--color-border)]"
                    }`}
                  >
                    Bestseller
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
