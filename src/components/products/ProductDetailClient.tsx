"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Heart,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { formatPKR } from "@/lib/utils";
import type { ProductWithRelations, ReviewRecord, SizeChartRecord } from "@/lib/db/queries";
import { SizeGuideViewer } from "@/components/size-guide/SizeGuideViewer";

interface ProductDetailClientProps {
  product: ProductWithRelations;
  sizeChart: SizeChartRecord | null;
  reviews: ReviewRecord[];
  deliveryText: string;
  tbypPolicySummary: string;
  tbypCities: string[];
}

export function ProductDetailClient({
  product,
  sizeChart,
  reviews,
  deliveryText,
  tbypPolicySummary,
  tbypCities,
}: ProductDetailClientProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || "");
  const variantsForColor = product.variants.filter((v) => v.color_name === selectedColor);
  const firstInStock = variantsForColor.find((v) => v.stock_qty > 0) || variantsForColor[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(firstInStock?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [showSizeChart, setShowSizeChart] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    variantsForColor[0] ||
    null;

  const activePrice = selectedVariant?.price_override_paisa ?? product.price_paisa;
  const hasSale =
    typeof product.compare_at_paisa === "number" && product.compare_at_paisa > activePrice;

  function handleColorChange(colorName: string) {
    setSelectedColor(colorName);
    const matching = product.variants.filter((v) => v.color_name === colorName);
    const preferred =
      matching.find((v) => v.size_label === selectedVariant?.size_label && v.stock_qty > 0) ||
      matching.find((v) => v.stock_qty > 0) ||
      matching[0];
    setSelectedVariantId(preferred?.id || "");
    setQuantity(1);
    setFeedback(null);
  }

  async function handleAddToCart() {
    if (!selectedVariant || selectedVariant.stock_qty <= 0) {
      setFeedback({ type: "err", msg: "Selected size/colour is currently out of stock." });
      return;
    }
    setAdding(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant.id,
          quantity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", msg: data.error || "Could not add item to cart." });
      } else {
        setFeedback({ type: "ok", msg: "Added to your shopping bag." });
        window.dispatchEvent(new Event("jaiseho:cart-updated"));
      }
    } catch {
      setFeedback({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlist() {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.status === 401) {
      setFeedback({ type: "err", msg: "Please sign in to save items to your wishlist." });
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setWishlisted(Boolean(data.wishlisted));
      setFeedback({
        type: "ok",
        msg: data.wishlisted ? "Saved to your wishlist." : "Removed from wishlist.",
      });
    }
  }

  const activeImage = product.images[selectedImageIdx] || product.images[0];

  return (
    <div className="space-y-14">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white">
            {activeImage ? (
              <img
                src={activeImage.url}
                alt={activeImage.alt_text}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[var(--color-muted)]">
                No product image
              </div>
            )}
            {Boolean(product.is_demo) && (
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--color-plum)] shadow-sm">
                Demo Catalogue Entry
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    idx === selectedImageIdx
                      ? "border-[var(--color-plum)]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt={img.alt_text} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            <Link href={`/shop/${product.gender}`} className="hover:text-[var(--color-plum)]">
              {product.gender}
            </Link>
            <span>/</span>
            <Link href={`/category/${product.category_slug}`} className="hover:text-[var(--color-plum)]">
              {product.category_name}
            </Link>
            <span>/</span>
            <span>{product.product_type}</span>
          </div>

          <h1 className="mt-2 font-editorial text-3xl font-semibold text-[var(--color-charcoal)] sm:text-4xl">
            {product.name}
          </h1>

          {product.collaboration_credit && (
            <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-sage-soft)] px-3 py-1 text-xs font-medium text-[var(--color-charcoal)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-plum)]" />
              {product.collaboration_credit}
            </p>
          )}

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[var(--color-plum)]">
              {formatPKR(activePrice)}
            </span>
            {hasSale && product.compare_at_paisa && (
              <span className="text-base text-[var(--color-muted-light)] line-through">
                {formatPKR(product.compare_at_paisa)}
              </span>
            )}
            <span className="text-xs text-[var(--color-muted)]">PKR · Inclusive of listed price</span>
          </div>

          <p className="mt-4 leading-relaxed text-[var(--color-charcoal)]/90">
            {product.description}
          </p>

          {/* Colour Display / Selector (only interactive when multiple colours exist) */}
          {product.colors.length === 1 ? (
            <div className="mt-6 flex items-center gap-2 text-sm">
              <span className="font-semibold text-[var(--color-charcoal)]">Shade:</span>
              <span
                className="h-4 w-4 rounded-full border border-black/15"
                style={{ backgroundColor: product.colors[0].hex }}
              />
              <span className="text-[var(--color-muted)]">{product.colors[0].name}</span>
            </div>
          ) : product.colors.length > 1 ? (
            <div className="mt-6">
              <p className="text-sm font-semibold text-[var(--color-charcoal)]">
                Colour: <span className="font-normal text-[var(--color-muted)]">{selectedColor}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorChange(c.name)}
                    aria-pressed={selectedColor === c.name}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selectedColor === c.name
                        ? "border-[var(--color-plum)] bg-[var(--color-plum)] text-white"
                        : "border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--color-charcoal)]">
                Size{" "}
                <span className="font-normal text-[var(--color-muted)]">
                  (Starts at 23″ chest onwards)
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowSizeChart((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-plum)] underline underline-offset-4 hover:text-[var(--color-terracotta)]"
              >
                <Ruler className="h-3.5 w-3.5" />
                {showSizeChart ? "Hide Size Chart" : "View Size Chart"}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {variantsForColor.map((v) => {
                const oos = v.stock_qty <= 0;
                const active = selectedVariant?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={oos}
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setQuantity(1);
                      setFeedback(null);
                    }}
                    className={`min-w-[4.2rem] rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      oos
                        ? "cursor-not-allowed border-[var(--color-border)] bg-black/5 text-[var(--color-muted-light)] line-through"
                        : active
                        ? "border-[var(--color-plum)] bg-[var(--color-plum)] text-white"
                        : "border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
                    }`}
                  >
                    {v.size_label}
                  </button>
                );
              })}
            </div>

            {/* Stock status */}
            <div className="mt-2.5 text-xs">
              {selectedVariant ? (
                selectedVariant.stock_qty > 0 ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    In stock ({selectedVariant.stock_qty} available · SKU: {selectedVariant.sku})
                  </span>
                ) : (
                  <span className="font-medium text-red-700">
                    Out of stock for this variant
                  </span>
                )
              ) : (
                <span className="text-[var(--color-muted)]">Select a size</span>
              )}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-[var(--color-border)] bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-base font-semibold hover:bg-black/5"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(selectedVariant ? Math.max(1, selectedVariant.stock_qty) : 1, q + 1)
                  )
                }
                className="px-3.5 py-2.5 text-base font-semibold hover:bg-black/5"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || !selectedVariant || selectedVariant.stock_qty <= 0}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-terracotta)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {adding ? "Adding..." : "Add to Bag"}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-plum)] hover:border-[var(--color-plum)]"
            >
              <Heart className={`h-5 w-5 ${wishlisted ? "fill-[var(--color-terracotta)] text-[var(--color-terracotta)]" : ""}`} />
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mt-3 rounded-xl px-4 py-2.5 text-sm ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-900"
              }`}
            >
              {feedback.msg}{" "}
              {feedback.type === "ok" && (
                <Link href="/cart" className="ml-2 font-semibold underline">
                  View Bag →
                </Link>
              )}
            </div>
          )}

          {/* Delivery & Try Before You Pay */}
          <div className="mt-6 space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-4 text-sm">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-plum)]" />
              <div>
                <p className="font-semibold text-[var(--color-charcoal)]">
                  Cash on Delivery (PKR)
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {deliveryText || "Delivery details shown at checkout."}
                </p>
              </div>
            </div>

            {Boolean(product.try_before_pay_eligible) && (
              <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-terracotta)]" />
                <div>
                  <p className="font-semibold text-[var(--color-charcoal)]">
                    Try Before You Pay — Requestable at Checkout
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                    {tbypPolicySummary} Currently configured cities: {tbypCities.join(", ")} (subject to courier partner confirmation).
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Fabric, Care, Fit Details */}
          <dl className="mt-6 divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)] bg-white px-4 text-sm">
            <div className="py-3.5">
              <dt className="font-semibold text-[var(--color-charcoal)]">Fabric</dt>
              <dd className="mt-1 text-[var(--color-muted)]">{product.fabric}</dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[var(--color-charcoal)]">Fit Notes</dt>
              <dd className="mt-1 text-[var(--color-muted)]">{product.fit_notes}</dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[var(--color-charcoal)]">Care Instructions</dt>
              <dd className="mt-1 text-[var(--color-muted)]">{product.care_instructions}</dd>
            </div>
            {product.model_notes && (
              <div className="py-3.5">
                <dt className="font-semibold text-[var(--color-charcoal)]">Model Notes</dt>
                <dd className="mt-1 text-[var(--color-muted)]">{product.model_notes}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Inline Product Size Chart */}
      {showSizeChart && sizeChart && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <SizeGuideViewer charts={[sizeChart]} compact />
        </section>
      )}

      {/* Customer Reviews */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6 sm:p-8">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
          Customer Reviews
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            No customer reviews yet for this piece. Verified reviews will appear here after completed orders.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--color-charcoal)]">
                    {rev.author_name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Boolean(rev.is_verified_purchase) && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
                        Verified Purchase
                      </span>
                    )}
                    {Boolean(rev.is_sample) && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                        Sample Demo Content
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs font-semibold text-[var(--color-terracotta)]">
                  {"★".repeat(rev.rating)}
                  {"☆".repeat(5 - rev.rating)}
                </p>
                {rev.title && (
                  <p className="mt-2 text-sm font-semibold text-[var(--color-charcoal)]">
                    {rev.title}
                  </p>
                )}
                <p className="mt-1 text-sm text-[var(--color-muted)]">{rev.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
