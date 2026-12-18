import Link from "next/link";
import { ArrowRight, CheckCircle2, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import {
  getApprovedReviewsForHome,
  getBestsellerProducts,
  getCategories,
  getProducts,
  getSiteSettings,
} from "@/lib/db/queries";
import { copy } from "@/lib/i18n/en";
import { ProductCard } from "@/components/products/ProductCard";
import { FadeInSection } from "@/components/ui/MotionPrimitives";
import { BoutiqueRailHero } from "@/components/home/BoutiqueRailHero";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const categories = getCategories(true);
  const allProducts = getProducts({ sort: "newest" });
  const featured = allProducts.slice(0, 4);
  const featuredIds = new Set(featured.map((p) => p.id));
  const bestsellers = getBestsellerProducts(12)
    .filter((p) => !featuredIds.has(p.id))
    .slice(0, 4);
  const reviews = getApprovedReviewsForHome(3);

  return (
    <div>
      {/* 1. Interactive Boutique Rail Hero (curved gold rail hanging Jaise Ho's real products) */}
      <BoutiqueRailHero
        products={allProducts.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          gender: p.gender,
          category_slug: p.category_slug,
          category_name: p.category_name,
          product_type: p.product_type,
          price_paisa: p.price_paisa,
          compare_at_paisa: p.compare_at_paisa,
          fabric: p.fabric,
          fit_notes: p.fit_notes,
          image_url: p.images[0]?.url || "/images/editorial/cat-western.jpg",
          color_name: p.colors[0]?.name || "Signature",
          variants: p.variants.map((v) => ({
            id: v.id,
            size_label: v.size_label,
            stock_qty: v.stock_qty,
          })),
        }))}
      />

      {/* 2. Brand Statement */}
      <FadeInSection className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-terracotta)]">
          Our Promise
        </p>
        <h2 className="mt-3 font-editorial text-3xl font-semibold text-[var(--color-plum)] sm:text-4xl">
          {copy.home.statementTitle}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
          {copy.home.statementBody}
        </p>
      </FadeInSection>

      {/* 3. Category Tiles: Western Wear, Women's Winter Festive & Men's Winter Festive */}
      <FadeInSection className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {categories.slice(0, 3).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-sm"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={cat.image_url || "/images/editorial/cat-western.jpg"}
                  alt={`${cat.name} inclusive collection at Jaise Ho`}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-plum)]/90 via-[var(--color-plum)]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-sage)]">
                  Winter Collection
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-semibold">{cat.name}</h3>
                <p className="mt-2 line-clamp-2 text-xs text-white/90">{cat.description}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white underline decoration-[var(--color-terracotta)] decoration-2 underline-offset-4">
                  Explore {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </FadeInSection>

      {/* 4. Featured / New Arrivals */}
      <FadeInSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
              Just Dropped (Demo Catalogue)
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
              Featured &amp; New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-plum)] hover:text-[var(--color-terracotta)]"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </FadeInSection>

      {/* 5. Inclusive Sizing Explainer (23"+ Chest) */}
      <FadeInSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-[var(--color-border)] bg-white p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-sage-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-charcoal)]">
              <Ruler className="h-3.5 w-3.5 text-[var(--color-plum)]" />
              Transparent Sizing · Zero Guesswork
            </span>
            <h2 className="mt-4 font-editorial text-3xl font-semibold text-[var(--color-plum)] sm:text-4xl">
              Tailored fits built for real comfort and confidence.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted)] sm:text-base">
              Standard S/M/L labels vary wildly across local brands. Every Jaise Ho garment carries its own clear measurement table in both inches and centimetres, with honest fit notes and zero weight-based assumptions.
            </p>
            <ul className="mt-5 grid gap-2.5 text-sm text-[var(--color-charcoal)] sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-terracotta)]" />
                Extended inclusive size range
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-terracotta)]" />
                Inches &amp; centimetres toggle
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-terracotta)]" />
                Garment-specific fit notes
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-terracotta)]" />
                No weight labels — ever
              </li>
            </ul>
            <Link
              href="/size-guide"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
            >
              Open Interactive Size Guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/editorial/men-collection.jpg"
              alt="Men's inclusive linen shirt editorial at Jaise Ho"
              className="aspect-[4/5] w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </FadeInSection>

      {/* 6. Best Sellers */}
      <FadeInSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
              Community Favourites
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-plum)] hover:text-[var(--color-terracotta)]"
          >
            Shop Full Catalogue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </FadeInSection>

      {/* 7. Try Before You Pay + Collaboration Split */}
      <FadeInSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Try Before You Pay */}
          <div className="flex flex-col justify-between rounded-3xl border border-[var(--color-border)] bg-white p-8 sm:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                {copy.tryBeforePay.badge}
              </span>
              <h2 className="mt-4 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
                {copy.tryBeforePay.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                {settings.tryBeforePay.policySummary}
              </p>
              <p className="mt-3 text-xs font-medium text-[var(--color-charcoal)]">
                Currently configured cities: {settings.tryBeforePay.eligibleCities.join(", ")} ·{" "}
                {settings.tryBeforePay.tryWindowMinutes}-minute window when approved by courier partner.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/shipping-returns"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-plum)] underline underline-offset-4 hover:text-[var(--color-terracotta)]"
              >
                Read full Try Before You Pay policy <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Collaboration Feature */}
          <div className="flex flex-col justify-between rounded-3xl bg-[var(--color-plum)] p-8 text-white sm:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[var(--color-sage)]">
                <Sparkles className="h-3.5 w-3.5" />
                Community &amp; Brand Collaborations
              </span>
              <h2 className="mt-4 font-editorial text-3xl font-semibold">
                {copy.collaboration.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                {copy.collaboration.subtitle}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/collaborate"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-terracotta)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)]"
              >
                {copy.collaboration.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </FadeInSection>

      {/* 8. Customer Reviews (Real / Clearly Labelled Sample) */}
      {reviews.length > 0 && (
        <FadeInSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
              Community Notes
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
              What Customers Say
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--color-border)] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--color-terracotta)]">
                    {"★".repeat(rev.rating)}
                    {"☆".repeat(5 - rev.rating)}
                  </span>
                  {Boolean(rev.is_sample) ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      Sample Demo Review
                    </span>
                  ) : Boolean(rev.is_verified_purchase) ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                      Verified Purchase
                    </span>
                  ) : null}
                </div>
                {rev.title && (
                  <h3 className="mt-3 font-editorial text-lg font-semibold text-[var(--color-charcoal)]">
                    {rev.title}
                  </h3>
                )}
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{rev.body}</p>
                <p className="mt-4 text-xs font-semibold text-[var(--color-plum)]">
                  {rev.author_name} · {rev.product_name}
                </p>
              </div>
            ))}
          </div>
        </FadeInSection>
      )}
    </div>
  );
}
