import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProductReviews,
  getProducts,
  getSiteSettings,
  getSizeChartById,
} from "@/lib/db/queries";
import { formatPKR, paisaToPKR } from "@/lib/utils";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: `${product.name} (${formatPKR(product.price_paisa)})`,
    description: product.description,
    openGraph: {
      title: `${product.name} — Jaise Ho`,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0].url, alt: product.images[0].alt_text }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const sizeChart = getSizeChartById(product.size_chart_id);
  const reviews = getProductReviews(product.id);
  const settings = getSiteSettings();
  const related = getProducts({
    gender: product.gender,
    limit: 5,
  })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: "Jaise Ho" },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: paisaToPKR(product.price_paisa),
      availability:
        product.total_stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient
        product={product}
        sizeChart={sizeChart}
        reviews={reviews}
        deliveryText={settings.shipping.estimatedDaysText}
        tbypPolicySummary={settings.tryBeforePay.policySummary}
        tbypCities={settings.tryBeforePay.eligibleCities}
      />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            You May Also Like
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
