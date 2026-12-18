"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, ShieldCheck, Smartphone, Truck } from "lucide-react";
import { formatPKR } from "@/lib/utils";
import type { CartSummary } from "@/lib/cart/cart-service";
import type { SiteSettingsMap } from "@/lib/db/seed-data";

interface CheckoutClientProps {
  cart: CartSummary;
  supportedCities: string[];
  paymentsConfig: SiteSettingsMap["payments"];
  tbypConfig: {
    enabled: boolean;
    eligibleCities: string[];
    tryWindowMinutes: number;
    policySummary: string;
  };
  defaultValues: {
    name: string;
    phone: string;
    email: string;
    address: string;
    area: string;
    city: string;
    postalCode: string;
  };
}

export function CheckoutClient({
  cart,
  supportedCities,
  paymentsConfig,
  tbypConfig,
  defaultValues,
}: CheckoutClientProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    customerName: defaultValues.name,
    customerPhone: defaultValues.phone,
    customerEmail: defaultValues.email,
    shippingAddress: defaultValues.address,
    shippingArea: defaultValues.area,
    shippingCity: defaultValues.city || supportedCities[0] || "Lahore",
    shippingPostalCode: defaultValues.postalCode,
    orderNotes: "",
    paymentMethod: "COD" as "COD" | "JAZZCASH" | "EASYPAISA" | "BANK_TRANSFER",
    paymentReference: "",
    requestTryBeforePay: false,
    tryBeforePayPolicyAccepted: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cityInTbypList = tbypConfig.eligibleCities.some(
    (c) => c.toLowerCase() === form.shippingCity.toLowerCase()
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        return;
      }
      window.dispatchEvent(new Event("jaiseho:cart-updated"));
      router.push(`/order-confirmation/${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        )}

        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Delivery Details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-name" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Full Name *
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-phone" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Phone Number (Pakistan) *
              </label>
              <input
                id="co-phone"
                type="tel"
                required
                placeholder="0300-1234567"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Email (Optional)
              </label>
              <input
                id="co-email"
                type="email"
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-city" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                City *
              </label>
              <select
                id="co-city"
                value={form.shippingCity}
                onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm"
              >
                {supportedCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-addr" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Street Address *
              </label>
              <input
                id="co-addr"
                type="text"
                required
                placeholder="House / Flat, Street, Sector or Block"
                value={form.shippingAddress}
                onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-area" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Area / Neighbourhood
              </label>
              <input
                id="co-area"
                type="text"
                placeholder="e.g. DHA Phase 5, Gulberg, F-7"
                value={form.shippingArea}
                onChange={(e) => setForm({ ...form, shippingArea: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-postal" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Postal Code (Optional)
              </label>
              <input
                id="co-postal"
                type="text"
                value={form.shippingPostalCode}
                onChange={(e) => setForm({ ...form, shippingPostalCode: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-notes" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Order Notes (Optional)
              </label>
              <textarea
                id="co-notes"
                rows={2}
                value={form.orderNotes}
                onChange={(e) => setForm({ ...form, orderNotes: e.target.value })}
                placeholder="Delivery landmark or preferred call time"
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Payment Methods (COD, JazzCash, EasyPaisa, Bank Transfer / Raast) */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Payment Method (PKR)
          </h2>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Choose Cash on Delivery or transfer via JazzCash, EasyPaisa, or Bank/Raast.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {paymentsConfig.codEnabled && (
              <button
                type="button"
                onClick={() => setForm({ ...form, paymentMethod: "COD", paymentReference: "" })}
                className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.paymentMethod === "COD"
                    ? "border-[var(--color-plum)] bg-[var(--color-ivory)]/70"
                    : "border-[var(--color-border)] bg-white hover:border-[var(--color-plum)]/40"
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-plum)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-charcoal)]">Cash on Delivery</p>
                  <p className="text-[11px] text-[var(--color-muted)]">Pay cash in PKR at your doorstep</p>
                </div>
              </button>
            )}

            {paymentsConfig.jazzcashEnabled && (
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, paymentMethod: "JAZZCASH", requestTryBeforePay: false })
                }
                className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.paymentMethod === "JAZZCASH"
                    ? "border-[var(--color-plum)] bg-[var(--color-ivory)]/70"
                    : "border-[var(--color-border)] bg-white hover:border-[var(--color-plum)]/40"
                }`}
              >
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#B71C1C]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-charcoal)]">JazzCash</p>
                  <p className="text-[11px] text-[var(--color-muted)]">Mobile wallet transfer + TID</p>
                </div>
              </button>
            )}

            {paymentsConfig.easypaisaEnabled && (
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, paymentMethod: "EASYPAISA", requestTryBeforePay: false })
                }
                className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.paymentMethod === "EASYPAISA"
                    ? "border-[var(--color-plum)] bg-[var(--color-ivory)]/70"
                    : "border-[var(--color-border)] bg-white hover:border-[var(--color-plum)]/40"
                }`}
              >
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-charcoal)]">EasyPaisa</p>
                  <p className="text-[11px] text-[var(--color-muted)]">Mobile wallet transfer + TID</p>
                </div>
              </button>
            )}

            {paymentsConfig.bankTransferEnabled && (
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, paymentMethod: "BANK_TRANSFER", requestTryBeforePay: false })
                }
                className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.paymentMethod === "BANK_TRANSFER"
                    ? "border-[var(--color-plum)] bg-[var(--color-ivory)]/70"
                    : "border-[var(--color-border)] bg-white hover:border-[var(--color-plum)]/40"
                }`}
              >
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-plum)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-charcoal)]">
                    Bank Transfer / Raast
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)]">IBFT or Raast transfer + Reference</p>
                </div>
              </button>
            )}
          </div>

          {/* Transfer Details & Transaction Reference Input */}
          {form.paymentMethod !== "COD" && (
            <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/70 p-4 text-xs">
              {form.paymentMethod === "JAZZCASH" && (
                <div>
                  <p className="font-semibold text-[var(--color-plum)]">JazzCash Transfer Details</p>
                  <p className="mt-1">Account Title: <strong>{paymentsConfig.jazzcashAccountTitle}</strong></p>
                  <p>JazzCash Number: <strong className="font-mono">{paymentsConfig.jazzcashNumber}</strong></p>
                </div>
              )}
              {form.paymentMethod === "EASYPAISA" && (
                <div>
                  <p className="font-semibold text-[var(--color-plum)]">EasyPaisa Transfer Details</p>
                  <p className="mt-1">Account Title: <strong>{paymentsConfig.easypaisaAccountTitle}</strong></p>
                  <p>EasyPaisa Number: <strong className="font-mono">{paymentsConfig.easypaisaNumber}</strong></p>
                </div>
              )}
              {form.paymentMethod === "BANK_TRANSFER" && (
                <div>
                  <p className="font-semibold text-[var(--color-plum)]">Bank / Raast Transfer Details</p>
                  <p className="mt-1">Bank: <strong>{paymentsConfig.bankName}</strong></p>
                  <p>Account Title: <strong>{paymentsConfig.bankAccountTitle}</strong></p>
                  <p>IBAN / Account: <strong className="font-mono">{paymentsConfig.bankIban}</strong></p>
                </div>
              )}

              <div>
                <label htmlFor="co-tid" className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-charcoal)]">
                  Transaction ID / Transfer Reference (TID) *
                </label>
                <input
                  id="co-tid"
                  type="text"
                  required
                  minLength={4}
                  placeholder="Enter your JazzCash / EasyPaisa / Bank TID"
                  value={form.paymentReference}
                  onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
                />
                <p className="mt-1 text-[11px] text-[var(--color-muted)]">
                  Our team will verify your transfer reference before dispatch.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Try Before You Pay Request */}
        {tbypConfig.enabled && (
          <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-terracotta)]" />
              <div className="flex-1">
                <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
                  Try Before You Pay (Optional Request)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                  {tbypConfig.policySummary}
                </p>

                <div className="mt-3 rounded-lg bg-[var(--color-ivory)] px-3 py-2 text-xs">
                  {cityInTbypList ? (
                    <span className="font-medium text-emerald-900">
                      ✓ <strong>{form.shippingCity}</strong> is in our configured Try Before You Pay city list (subject to courier partner confirmation prior to dispatch).
                    </span>
                  ) : (
                    <span className="font-medium text-amber-900">
                      Note: <strong>{form.shippingCity}</strong> is currently outside our configured Try Before You Pay cities ({tbypConfig.eligibleCities.join(", ")}). You may still request it, and it will be recorded as Unavailable unless area coverage expands.
                    </span>
                  )}
                </div>

                <label className="mt-4 flex items-start gap-2.5 text-sm font-medium text-[var(--color-charcoal)]">
                  <input
                    type="checkbox"
                    checked={form.requestTryBeforePay}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        requestTryBeforePay: e.target.checked,
                        tryBeforePayPolicyAccepted: e.target.checked
                          ? form.tryBeforePayPolicyAccepted
                          : false,
                      })
                    }
                    className="mt-0.5 rounded accent-[var(--color-terracotta)]"
                  />
                  <span>Request Try Before You Pay for this order</span>
                </label>

                {form.requestTryBeforePay && (
                  <label className="mt-3 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
                    <input
                      type="checkbox"
                      required
                      checked={form.tryBeforePayPolicyAccepted}
                      onChange={(e) =>
                        setForm({ ...form, tryBeforePayPolicyAccepted: e.target.checked })
                      }
                      className="mt-0.5 rounded accent-[var(--color-plum)]"
                    />
                    <span>
                      I understand that Try Before You Pay is subject to confirmed courier support and Jaise Ho&apos;s published policy ({tbypConfig.tryWindowMinutes}-minute window, original tags intact, and delivery fee applies if all items are declined).
                    </span>
                  </label>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Summary */}
      <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-6 lg:col-span-5 lg:self-start">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Order Summary
        </h2>
        <ul className="mt-4 divide-y divide-[var(--color-border)] text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-[var(--color-charcoal)]">{item.product_name}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  {item.size_label} · {item.color_name} × {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-semibold">{formatPKR(item.line_total_paisa)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Subtotal</dt>
            <dd>{formatPKR(cart.subtotalPaisa)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Shipping</dt>
            <dd>{cart.shippingFeePaisa === 0 ? "Free" : formatPKR(cart.shippingFeePaisa)}</dd>
          </div>
          <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-bold text-[var(--color-plum)]">
            <dt>Total Payable ({form.paymentMethod.replace("_", " ")})</dt>
            <dd>{formatPKR(cart.totalPaisa)}</dd>
          </div>
        </dl>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-full bg-[var(--color-terracotta)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] disabled:opacity-60"
        >
          {submitting
            ? "Placing Order..."
            : `Confirm Order (${formatPKR(cart.totalPaisa)})`}
        </button>
      </aside>
    </form>
  );
}
