import type { Metadata } from "next";
import { Suspense } from "react";
import { getAvailableFilterOptions, getProducts } from "@/lib/db/queries";
import { ShopCatalogClient } from "@/components/products/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Women's Inclusive Collection",
  description:
    "Shop Jaise Ho's Women's Western and Festive Wear in extended sizes starting from 23 inches chest onwards.",
};

export default async function ShopWomenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const products = getProducts({
    gender: "women",
    category: str(sp.category),
    productType: str(sp.type),
    size: str(sp.size),
    color: str(sp.color),
    fabric: str(sp.fabric),
    minPrice: str(sp.minPrice) ? Number(str(sp.minPrice)) : undefined,
    maxPrice: str(sp.maxPrice) ? Number(str(sp.maxPrice)) : undefined,
    inStockOnly: str(sp.inStock) === "1",
    q: str(sp.q),
    sort: (str(sp.sort) as "newest" | "price_asc" | "price_desc" | "featured") || "featured",
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
          Women&apos;s Collection
        </p>
        <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
          Shop Women
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">
          Contemporary co-ords, wrap blouses, kaftans, and festive sets designed for comfort, drape, and confidence.
        </p>
      </div>
      <Suspense fallback={<div className="py-12 text-center text-sm">Loading...</div>}>
        <ShopCatalogClient
          products={products}
          filterOptions={getAvailableFilterOptions()}
          lockedGender="women"
          basePath="/shop/women"
        />
      </Suspense>
    </div>
  );
}
