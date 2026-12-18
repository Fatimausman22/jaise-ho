"use client";

import { useState } from "react";
import { formatDatePK, formatPKR } from "@/lib/utils";

interface TrackedOrder {
  order: {
    order_number: string;
    customer_name: string;
    shipping_city: string;
    payment_method: string;
    payment_status: string;
    order_status: string;
    subtotal_paisa: number;
    shipping_fee_paisa: number;
    total_paisa: number;
    created_at: string;
  };
  items: {
    product_name: string;
    size_label: string;
    color_name: string;
    quantity: number;
    line_total_paisa: number;
  }[];
  history: { status: string; note: string | null; created_at: string }[];
  tryBeforePay: { status: string; outcome_note: string | null; city: string } | null;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [verification, setVerification] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrackedOrder | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, verification }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Order not found.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Order Lookup
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Track Your Order
      </h1>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        Enter your Order Number together with the phone number or email used at checkout.
      </p>

      <form
        onSubmit={handleTrack}
        className="mt-6 grid gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="to-num" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Order Number *
          </label>
          <input
            id="to-num"
            type="text"
            required
            placeholder="e.g. JH-20261218-A1B2C3"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="to-ver" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Phone Number or Email *
          </label>
          <input
            id="to-ver"
            type="text"
            required
            placeholder="0300-1234567 or you@example.com"
            value={verification}
            onChange={(e) => setVerification(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[var(--color-plum)] px-7 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)] disabled:opacity-60"
          >
            {loading ? "Checking..." : "Track Order"}
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {data && (
        <div className="mt-6 space-y-5 rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
            <div>
              <p className="font-mono text-sm font-bold text-[var(--color-plum)]">
                {data.order.order_number}
              </p>
              <p className="text-xs text-[var(--color-muted)]">
                {data.order.customer_name} · {data.order.shipping_city} · {formatDatePK(data.order.created_at)}
              </p>
            </div>
            <span className="rounded-full bg-[var(--color-plum)] px-3.5 py-1 text-xs font-semibold uppercase text-white">
              {data.order.order_status}
            </span>
          </div>

          {data.tryBeforePay && (
            <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-950">
              <strong>Try Before You Pay:</strong>{" "}
              <span className="uppercase">{data.tryBeforePay.status}</span>
              {data.tryBeforePay.outcome_note ? ` — ${data.tryBeforePay.outcome_note}` : ""}
            </div>
          )}

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">Items</h2>
            <ul className="mt-2 divide-y divide-[var(--color-border)] text-sm">
              {data.items.map((it, i) => (
                <li key={i} className="flex justify-between py-2">
                  <span>
                    {it.product_name} ({it.size_label}, {it.color_name}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatPKR(it.line_total_paisa)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right text-sm font-bold text-[var(--color-plum)]">
              Total ({data.order.payment_method}): {formatPKR(data.order.total_paisa)}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">Status Timeline</h2>
            <ol className="mt-2 space-y-2 border-l-2 border-[var(--color-plum)]/30 pl-4 text-xs">
              {data.history.map((h, i) => (
                <li key={i}>
                  <span className="font-semibold uppercase text-[var(--color-plum)]">{h.status}</span>{" "}
                  <span className="text-[var(--color-muted)]">· {formatDatePK(h.created_at)}</span>
                  {h.note && <p className="text-[var(--color-charcoal)]">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
