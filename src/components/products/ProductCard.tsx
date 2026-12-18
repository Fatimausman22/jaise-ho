"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { formatPKR } from "@/lib/utils";
import type { ProductWithRelations } from "@/lib/db/queries";

interface ProductCardProps {
  product: ProductWithRelations;
  initialWishlisted?: boolean;
}

export function ProductCard({ product, initialWishlisted = false }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null);
  const primaryImage = product.images[0];
  const isOutOfStock = product.total_stock <= 0;
  const hasSale =
    typeof product.compare_at_paisa === "number" &&
    product.compare_at_paisa > product.price_paisa;

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      if (res.status === 401) {
        setWishlistNotice("Sign in to save");
        setTimeout(() => setWishlistNotice(null), 2200);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setWishlisted(Boolean(data.wishlisted));
      }
    } catch {
      // ignore
    }
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-[3/4] overflow-hidden bg-[var(--color-ivory)]">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-[var(--color-muted)]">
            No image
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {Boolean(product.is_new_arrival) && (
            <span className="rounded-full bg-[var(--color-plum)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              New
            </span>
          )}
          {hasSale && (
            <span className="rounded-full bg-[var(--color-terracotta)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Sale
            </span>
          )}
          {Boolean(product.is_demo) && (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[var(--color-charcoal)] backdrop-blur-sm">
              Demo
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-[var(--color-charcoal)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[var(--color-plum)] shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-[var(--color-terracotta)] text-[var(--color-terracotta)]" : ""}`} />
        </button>

        {wishlistNotice && (
          <span className="absolute right-3 top-14 rounded-md bg-[var(--color-charcoal)] px-2 py-1 text-[11px] text-white shadow">
            {wishlistNotice}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
          <span className="capitalize">{product.gender} · {product.category_name}</span>
          <span>{product.product_type}</span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 font-editorial text-lg font-medium leading-snug text-[var(--color-charcoal)] group-hover:text-[var(--color-plum)]"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-[var(--color-plum)]">
            {formatPKR(product.price_paisa)}
          </span>
          {hasSale && product.compare_at_paisa && (
            <span className="text-xs text-[var(--color-muted-light)] line-through">
              {formatPKR(product.compare_at_paisa)}
            </span>
          )}
        </div>

        {/* Colour Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5" aria-label="Available colours">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-4 w-4 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}

        {/* Sizes */}
        <div className="mt-3 flex flex-wrap gap-1">
          {product.available_sizes.length > 0 ? (
            product.available_sizes.slice(0, 6).map((sz) => (
              <span
                key={sz}
                className="rounded border border-[var(--color-border)] bg-[var(--color-ivory)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-charcoal)]"
              >
                {sz}
              </span>
            ))
          ) : (
            <span className="text-xs text-[var(--color-muted)]">Currently out of stock</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
