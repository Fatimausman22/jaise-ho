import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db/queries";
import { formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shipping, Returns & Try Before You Pay Policy",
  description:
    "Cash on Delivery charges, shipping timelines in Pakistan, exchange rules, and Try Before You Pay eligibility.",
};

export default function ShippingReturnsPage() {
  const settings = getSiteSettings();
  const { shipping, tryBeforePay, policies } = settings;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Policies
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Shipping, Exchanges &amp; Try Before You Pay
      </h1>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Cash on Delivery &amp; Shipping Rates (PKR)
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-[var(--color-charcoal)]">
            <li>
              <strong>Standard Shipping Fee:</strong> {formatPKR(shipping.standardFeePaisa)} (configurable in Admin)
            </li>
            <li>
              <strong>Free Shipping Threshold:</strong> Orders of{" "}
              {formatPKR(shipping.freeShippingThresholdPaisa)} or more
            </li>
            <li>
              <strong>Estimated Delivery:</strong> {shipping.estimatedDaysText}
            </li>
            <li>
              <strong>Payment Method:</strong> Cash on Delivery (COD) in Pakistani Rupees (PKR)
            </li>
          </ul>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--color-muted)]">
            {policies.shippingReturns}
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
              Try Before You Pay Policy
            </h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
              Subject to Courier &amp; Area Eligibility
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
            {tryBeforePay.policySummary}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[var(--color-charcoal)]">
            <li>
              <strong>Currently Configured Cities:</strong>{" "}
              {tryBeforePay.eligibleCities.join(", ")}
            </li>
            <li>
              <strong>Configured Try-On Window:</strong> {tryBeforePay.tryWindowMinutes} minutes (when confirmed with courier partner)
            </li>
            <li>
              <strong>Partial Acceptance:</strong>{" "}
              {tryBeforePay.partialAcceptanceAllowed
                ? "You may keep the pieces that fit and pay only for kept items (subject to courier confirmation)."
                : "Full order acceptance or return applies."}
            </li>
            <li>
              <strong>If All Items Are Declined:</strong> Delivery fee of{" "}
              {formatPKR(tryBeforePay.deliveryFeeOnDeclinePaisa)} applies per published policy.
            </li>
          </ul>
          <p className="mt-4 rounded-xl bg-[var(--color-ivory)] p-3.5 text-xs text-[var(--color-muted)]">
            <strong>Operational notice:</strong> Not every courier partner permits opening or trying garments before payment. Every Try Before You Pay request is reviewed by Jaise Ho before dispatch, and your order status will clearly show whether the request is Approved or Unavailable.
          </p>
        </section>
      </div>
    </div>
  );
}
