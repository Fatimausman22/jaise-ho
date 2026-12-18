"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { ProductWithRelations } from "@/lib/db/queries";

interface ShopCatalogClientProps {
  products: ProductWithRelations[];
  filterOptions: {
    sizes: string[];
    colors: { color_name: string; color_hex: string }[];
    types: string[];
  };
  lockedGender?: string;
  lockedCategory?: string;
  basePath: string;
}

export function ShopCatalogClient({
  products,
  filterOptions,
  lockedGender,
  lockedCategory,
  basePath,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const current = {
    gender: lockedGender || searchParams.get("gender") || "",
    category: lockedCategory || searchParams.get("category") || "",
    type: searchParams.get("type") || "",
    size: searchParams.get("size") || "",
    color: searchParams.get("color") || "",
    fabric: searchParams.get("fabric") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    inStock: searchParams.get("inStock") === "1",
    sort: searchParams.get("sort") || "featured",
    q: searchParams.get("q") || "",
  };

  function updateFilter(patch: Record<string, string | boolean | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === false) {
        params.delete(k);
      } else if (v === true) {
        params.set(k, "1");
      } else {
        params.set(k, v);
      }
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function clearAll() {
    router.push(basePath);
    setDrawerOpen(false);
  }

  const filterForm = (
    <div className="space-y-6 text-sm">
      {!lockedGender && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Collection
          </label>
          <select
            value={current.gender}
            onChange={(e) => updateFilter({ gender: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
          >
            <option value="">All (Women &amp; Men)</option>
            <option value="women">Women</option>
            <option value="men">Men</option>
          </select>
        </div>
      )}

      {!lockedCategory && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Category
          </label>
          <select
            value={current.category}
            onChange={(e) => updateFilter({ category: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
          >
            <option value="">All Categories</option>
            <option value="western-wear">Western Wear</option>
            <option value="women-festive-wear">Women&apos;s Winter Festive</option>
            <option value="men-festive-wear">Men&apos;s Winter Festive</option>
            <option value="festive-wear">All Winter Festive</option>
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Product Type
        </label>
        <select
          value={current.type}
          onChange={(e) => updateFilter({ type: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
        >
          <option value="">All Types</option>
          {filterOptions.types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Size (23″+ Chest)
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filterOptions.sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => updateFilter({ size: current.size === sz ? "" : sz })}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                current.size === sz
                  ? "border-[var(--color-plum)] bg-[var(--color-plum)] text-white"
                  : "border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Colour
        </label>
        <select
          value={current.color}
          onChange={(e) => updateFilter({ color: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
        >
          <option value="">All Colours</option>
          {filterOptions.colors.map((c) => (
            <option key={c.color_name} value={c.color_name}>
              {c.color_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Fabric Keyword
        </label>
        <input
          type="text"
          defaultValue={current.fabric}
          onBlur={(e) => updateFilter({ fabric: e.target.value })}
          placeholder="e.g. Linen, Cotton, Silk"
          className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          Price Range (PKR)
        </label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min Rs."
            defaultValue={current.minPrice}
            onBlur={(e) => updateFilter({ minPrice: e.target.value })}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-2 text-xs"
          />
          <input
            type="number"
            min={0}
            placeholder="Max Rs."
            defaultValue={current.maxPrice}
            onBlur={(e) => updateFilter({ maxPrice: e.target.value })}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-2 text-xs"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-[var(--color-charcoal)]">
        <input
          type="checkbox"
          checked={current.inStock}
          onChange={(e) => updateFilter({ inStock: e.target.checked })}
          className="rounded accent-[var(--color-plum)]"
        />
        <span>In stock only</span>
      </label>

      <button
        type="button"
        onClick={clearAll}
        className="w-full rounded-lg border border-[var(--color-border)] bg-white py-2 text-xs font-semibold text-[var(--color-plum)] hover:bg-[var(--color-ivory)]"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div>
      {/* Top toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold text-[var(--color-charcoal)] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
          <p className="text-sm text-[var(--color-muted)]">
            Showing <strong className="text-[var(--color-charcoal)]">{products.length}</strong>{" "}
            {products.length === 1 ? "piece" : "pieces"}
            {current.q ? ` for “${current.q}”` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-xs font-medium text-[var(--color-muted)]">
            Sort:
          </label>
          <select
            id="catalog-sort"
            value={current.sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-ivory)] px-3 py-1.5 text-xs font-medium text-[var(--color-charcoal)]"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High (PKR)</option>
            <option value="price_desc">Price: High to Low (PKR)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden rounded-2xl border border-[var(--color-border)] bg-white p-5 lg:block lg:self-start">
          <h2 className="mb-4 font-editorial text-lg font-semibold text-[var(--color-plum)]">
            Refine Selection
          </h2>
          {filterForm}
        </aside>

        {/* Product Grid */}
        <div>
          {products.length === 0 ? (
            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-12 text-center">
              <p className="font-editorial text-xl text-[var(--color-plum)]">
                No pieces match those filters yet.
              </p>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Try clearing a filter or exploring our full inclusive collection.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 rounded-full bg-[var(--color-plum)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
              >
                Show All Pieces
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="ml-auto flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[var(--color-ivory)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
          </div>
        </div>
      )}
    </div>
  );
}
