"use client";

import Link from "next/link";
import { useState } from "react";
import { Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { formatPKR } from "@/lib/utils";
import type { CartSummary } from "@/lib/cart/cart-service";

export function CartClient({ initialCart }: { initialCart: CartSummary }) {
  const [cart, setCart] = useState<CartSummary>(initialCart);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateQty(itemId: string, quantity: number) {
    setBusyId(itemId);
    setError(null);
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update quantity.");
      } else {
        setCart(data);
        window.dispatchEvent(new Event("jaiseho:cart-updated"));
      }
    } catch {
      setError("Network error updating cart.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(itemId: string) {
    setBusyId(itemId);
    setError(null);
    try {
      const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
        window.dispatchEvent(new Event("jaiseho:cart-updated"));
      }
    } finally {
      setBusyId(null);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-[var(--color-plum)]/60" />
        <h2 className="mt-4 font-editorial text-2xl font-semibold text-[var(--color-plum)]">
          Your bag is currently empty
        </h2>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Explore our size-inclusive Western and Festive collections starting at 23″ chest onwards.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
        >
          Start Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        )}

        {cart.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-4 sm:flex-row sm:items-center"
          >
            <Link
              href={`/product/${item.slug}`}
              className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--color-ivory)]"
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.product_name}
                  className="h-full w-full object-cover"
                />
              )}
            </Link>

            <div className="flex-1">
              <Link
                href={`/product/${item.slug}`}
                className="font-editorial text-lg font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-plum)]"
              >
                {item.product_name}
              </Link>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Size: <strong>{item.size_label}</strong> · Colour: <strong>{item.color_name}</strong> · SKU: {item.sku}
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--color-plum)]">
                {formatPKR(item.unit_price_paisa)} each
              </p>
              {(item.stock_qty <= 0 || item.quantity > item.stock_qty) && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  Stock issue: only {item.stock_qty} available. Please adjust quantity.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <div className="inline-flex items-center rounded-lg border border-[var(--color-border)]">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => updateQty(item.id, item.quantity - 1)}
                  aria-label="Decrease quantity"
                  className="px-3 py-1.5 text-sm font-semibold hover:bg-black/5"
                >
                  −
                </button>
                <span className="min-w-7 text-center text-sm font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  disabled={busyId === item.id || item.quantity >= item.stock_qty}
                  onClick={() => updateQty(item.id, item.quantity + 1)}
                  aria-label="Increase quantity"
                  className="px-3 py-1.5 text-sm font-semibold hover:bg-black/5 disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[var(--color-charcoal)]">
                  {formatPKR(item.line_total_paisa)}
                </span>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.product_name}`}
                  className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-6 lg:col-span-4 lg:self-start">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Order Summary (PKR)
        </h2>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Subtotal ({cart.itemCount} items)</dt>
            <dd className="font-medium">{formatPKR(cart.subtotalPaisa)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Shipping (COD)</dt>
            <dd className="font-medium">
              {cart.shippingFeePaisa === 0 ? "Free" : formatPKR(cart.shippingFeePaisa)}
            </dd>
          </div>
          {cart.discountPaisa > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Discount</dt>
              <dd>-{formatPKR(cart.discountPaisa)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-bold text-[var(--color-plum)]">
            <dt>Total</dt>
            <dd>{formatPKR(cart.totalPaisa)}</dd>
          </div>
        </dl>

        {cart.shippingFeePaisa > 0 && (
          <p className="mt-3 rounded-lg bg-[var(--color-ivory)] px-3 py-2 text-xs text-[var(--color-muted)]">
            Free shipping applies on orders of {formatPKR(cart.freeShippingThresholdPaisa)} or more.
          </p>
        )}

        <Link
          href="/checkout"
          aria-disabled={cart.hasStockIssue}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-terracotta)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] ${
            cart.hasStockIssue ? "pointer-events-none opacity-50" : ""
          }`}
        >
          Proceed to COD Checkout <ArrowRight className="h-4 w-4" />
        </Link>

        <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
          Prices &amp; stock are re-verified on the server at checkout.
        </p>
      </aside>
    </div>
  );
}
