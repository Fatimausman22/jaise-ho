import type { Metadata } from "next";
import { Suspense } from "react";
import { getAvailableFilterOptions, getProducts } from "@/lib/db/queries";
import { ShopCatalogClient } from "@/components/products/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Inclusive Fashion",
  description:
    "Browse Jaise Ho's complete inclusive Western and Festive wear collection for women and men in Pakistan, with chest sizes from 23 inches onwards.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const products = getProducts({
    gender: str(sp.gender),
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

  const filterOptions = getAvailableFilterOptions();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
          Catalogue · Prices in PKR
        </p>
        <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
          Shop All Pieces
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">
          Trend-led Western and Festive garments crafted for extended proportions, starting at 23″ chest onwards.
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm">Loading catalogue...</div>}>
        <ShopCatalogClient
          products={products}
          filterOptions={filterOptions}
          basePath="/shop"
        />
      </Suspense>
    </div>
  );
}
