import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getAvailableFilterOptions,
  getCategories,
  getProducts,
} from "@/lib/db/queries";
import { ShopCatalogClient } from "@/components/products/ShopCatalogClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategories(true).find((c) => c.slug === slug);
  if (slug === "festive-wear" && !cat) {
    return {
      title: "Pakistani Winter Festive Wear — Women & Men",
      description:
        "Shop Jaise Ho's Pakistani-inspired Winter Festive Wear for women and men in extended sizes from 23 inches chest onwards.",
    };
  }
  if (!cat) return { title: "Category Not Found" };
  return {
    title: `${cat.name} — Inclusive Sizing`,
    description: cat.description || `Shop ${cat.name} in extended sizes at Jaise Ho.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const matched = getCategories(true).find((c) => c.slug === slug);
  const category =
    matched ||
    (slug === "festive-wear"
      ? {
          id: "all-festive",
          slug: "festive-wear",
          name: "Pakistani Winter Festive Wear",
          description:
            "Explore both Women's and Men's Pakistani-inspired winter festive velvet, karandi, and wool-blend ensembles starting from 23″ chest onwards.",
          collection_type: "festive",
          image_url: null,
          sort_order: 2,
          is_active: 1,
        }
      : null);
  if (!category) notFound();

  const products = getProducts({
    category: slug,
    gender: str(sp.gender),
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
          Category
        </p>
        <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted)]">{category.description}</p>
        )}
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm">Loading...</div>}>
        <ShopCatalogClient
          products={products}
          filterOptions={getAvailableFilterOptions()}
          lockedCategory={slug}
          basePath={`/category/${slug}`}
        />
      </Suspense>
    </div>
  );
}
