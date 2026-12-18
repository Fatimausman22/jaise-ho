import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { getDb, normalizeRow, normalizeRows } from "@/lib/db/client";
import { formatDatePK, formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const db = getDb();

  const order = normalizeRow<{
    id: string;
    order_number: string;
    customer_name: string;
    shipping_city: string;
    payment_method: string;
    payment_reference: string | null;
    order_status: string;
    subtotal_paisa: number;
    shipping_fee_paisa: number;
    total_paisa: number;
    created_at: string;
  }>(
    db
      .prepare(
        `SELECT id, order_number, customer_name, shipping_city, payment_method, payment_reference, order_status,
                subtotal_paisa, shipping_fee_paisa, total_paisa, created_at
         FROM orders WHERE order_number = ?`
      )
      .get(orderNumber)
  );

  if (!order) notFound();

  const items = normalizeRows<{
    id: string;
    product_name: string;
    size_label: string;
    color_name: string;
    quantity: number;
    line_total_paisa: number;
  }>(
    db
      .prepare(
        `SELECT id, product_name, size_label, color_name, quantity, line_total_paisa
         FROM order_items WHERE order_id = ?`
      )
      .all(order.id)
  );

  const tbyp = normalizeRow<{ status: string; outcome_note: string | null }>(
    db
      .prepare(`SELECT status, outcome_note FROM try_before_pay_requests WHERE order_id = ?`)
      .get(order.id)
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest">Order Confirmed</p>
            <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
              Thank you, {order.customer_name}!
            </h1>
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl bg-[var(--color-ivory)] p-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-[var(--color-muted)]">Order Number</p>
            <p className="font-mono font-bold text-[var(--color-plum)]">{order.order_number}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted)]">Payment</p>
            <p className="font-semibold">{order.payment_method.replace("_", " ")} (PKR)</p>
            {order.payment_reference && (
              <p className="mt-0.5 font-mono text-[11px] text-[var(--color-muted)]">
                Ref: {order.payment_reference}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted)]">Placed On</p>
            <p className="font-medium">{formatDatePK(order.created_at)}</p>
          </div>
        </div>

        {tbyp && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">
                Try Before You Pay Status:{" "}
                <span className="uppercase">{tbyp.status}</span>
              </p>
              {tbyp.outcome_note && <p className="mt-1 text-xs">{tbyp.outcome_note}</p>}
            </div>
          </div>
        )}

        <h2 className="mt-8 font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Items Ordered
        </h2>
        <ul className="mt-3 divide-y divide-[var(--color-border)] text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between py-3">
              <div>
                <p className="font-medium text-[var(--color-charcoal)]">{item.product_name}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  Size {item.size_label} · {item.color_name} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold">{formatPKR(item.line_total_paisa)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-[var(--color-border)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Subtotal</dt>
            <dd>{formatPKR(order.subtotal_paisa)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--color-muted)]">Shipping ({order.shipping_city})</dt>
            <dd>{order.shipping_fee_paisa === 0 ? "Free" : formatPKR(order.shipping_fee_paisa)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base font-bold text-[var(--color-plum)]">
            <dt>Total Payable</dt>
            <dd>{formatPKR(order.total_paisa)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/track-order"
            className="rounded-full bg-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
          >
            Track Order
          </Link>
          <Link
            href="/shop"
            className="rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-semibold text-[var(--color-charcoal)] hover:bg-[var(--color-ivory)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
