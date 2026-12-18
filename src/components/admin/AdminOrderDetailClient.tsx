"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDatePK, formatPKR } from "@/lib/utils";

interface OrderDetailProps {
  order: {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string | null;
    shipping_address: string;
    shipping_area: string | null;
    shipping_city: string;
    order_notes: string | null;
    order_status: string;
    payment_method: string;
    payment_reference: string | null;
    payment_status: string;
    subtotal_paisa: number;
    shipping_fee_paisa: number;
    total_paisa: number;
    created_at: string;
  };
  items: {
    id: string;
    product_name: string;
    variant_sku: string;
    size_label: string;
    color_name: string;
    quantity: number;
    line_total_paisa: number;
  }[];
  history: { id: string; status: string; note: string | null; created_at: string }[];
  tbyp: {
    id: string;
    status: string;
    city: string;
    area: string | null;
    outcome_note: string | null;
  } | null;
}

export function AdminOrderDetailClient({ order, items, history, tbyp }: OrderDetailProps) {
  const router = useRouter();
  const [orderStatus, setOrderStatus] = useState(order.order_status);
  const [paymentStatus, setPaymentStatus] = useState(order.payment_status);
  const [note, setNote] = useState("");
  const [tbypStatus, setTbypStatus] = useState(tbyp?.status || "requested");
  const [tbypNote, setTbypNote] = useState(tbyp?.outcome_note || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderStatus,
        paymentStatus,
        note: note || undefined,
        tbypStatus: tbyp ? tbypStatus : undefined,
        tbypOutcomeNote: tbyp ? tbypNote : undefined,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("Order updated and audit log recorded.");
      setNote("");
      router.refresh();
    } else {
      setMsg("Failed to update order.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <p className="font-mono text-xs font-semibold text-[var(--color-terracotta)]">
          {order.order_number}
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
          {order.customer_name}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          {order.customer_phone} {order.customer_email ? `· ${order.customer_email}` : ""} · Placed {formatDatePK(order.created_at)}
        </p>
        <p className="mt-2 text-sm text-[var(--color-charcoal)]">
          <strong>Delivery:</strong> {order.shipping_address}
          {order.shipping_area ? `, ${order.shipping_area}` : ""}, {order.shipping_city}
        </p>
        <p className="mt-2 text-sm text-[var(--color-charcoal)]">
          <strong>Payment:</strong> {order.payment_method.replace("_", " ")} ({order.payment_status.toUpperCase()})
          {order.payment_reference ? (
            <span className="ml-2 rounded bg-[var(--color-ivory)] px-2 py-0.5 font-mono text-xs text-[var(--color-plum)]">
              Ref / TID: {order.payment_reference}
            </span>
          ) : null}
        </p>
        {order.order_notes && (
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            <strong>Customer Note:</strong> {order.order_notes}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status & TBYP Controls */}
        <form onSubmit={saveUpdate} className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Manage Order &amp; COD Status
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Order Status</label>
            <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
              {["pending", "confirmed", "processing", "dispatched", "delivered", "cancelled", "returned"].map((s) => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">COD Payment Status</label>
            <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
              {["pending", "paid", "refunded", "void"].map((s) => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Internal / Timeline Note</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Courier tracking #, call verification, etc." className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
          </div>

          {tbyp && (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase text-amber-900">
                Try Before You Pay Request ({tbyp.city}{tbyp.area ? `, ${tbyp.area}` : ""})
              </p>
              <select value={tbypStatus} onChange={(e) => setTbypStatus(e.target.value)} className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs">
                {["requested", "approved", "unavailable", "completed", "declined"].map((s) => (
                  <option key={s} value={s}>{s.toUpperCase()}</option>
                ))}
              </select>
              <textarea
                rows={2}
                value={tbypNote}
                onChange={(e) => setTbypNote(e.target.value)}
                placeholder="Outcome / courier confirmation reason..."
                className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          <button type="submit" disabled={saving} className="rounded-full bg-[var(--color-plum)] px-6 py-2.5 text-xs font-semibold text-white">
            {saving ? "Saving..." : "Save Order Update"}
          </button>
          {msg && <p className="text-xs font-medium text-emerald-800">{msg}</p>}
        </form>

        {/* Items & Audit Trail */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
            <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Items</h2>
            <ul className="mt-3 divide-y divide-[var(--color-border)]">
              {items.map((it) => (
                <li key={it.id} className="flex justify-between py-2.5">
                  <div>
                    <p className="font-medium">{it.product_name}</p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {it.size_label} · {it.color_name} · SKU {it.variant_sku} × {it.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">{formatPKR(it.line_total_paisa)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-[var(--color-border)] pt-3 text-right font-bold text-[var(--color-plum)]">
              Total: {formatPKR(order.total_paisa)}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 text-xs">
            <h2 className="font-editorial text-lg font-semibold text-[var(--color-plum)]">
              Order Audit Trail
            </h2>
            <ol className="mt-3 space-y-2 border-l-2 border-[var(--color-plum)]/30 pl-3">
              {history.map((h) => (
                <li key={h.id}>
                  <span className="font-semibold uppercase text-[var(--color-plum)]">{h.status}</span>{" "}
                  <span className="text-[var(--color-muted)]">· {formatDatePK(h.created_at)}</span>
                  {h.note && <p className="text-[var(--color-charcoal)]">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
