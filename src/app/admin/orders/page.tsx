import Link from "next/link";
import { getDb, normalizeRows } from "@/lib/db/client";
import { formatDatePK, formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminOrdersPage() {
  const db = getDb();
  const orders = normalizeRows<{
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    shipping_city: string;
    order_status: string;
    payment_status: string;
    total_paisa: number;
    created_at: string;
    tbyp_status: string | null;
  }>(
    db
      .prepare(
        `SELECT o.id, o.order_number, o.customer_name, o.customer_phone, o.shipping_city,
                o.order_status, o.payment_status, o.total_paisa, o.created_at,
                t.status as tbyp_status
         FROM orders o
         LEFT JOIN try_before_pay_requests t ON t.order_id = o.id
         ORDER BY o.created_at DESC`
      )
      .all()
  );

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Orders &amp; Try Before You Pay ({orders.length})
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-xs uppercase text-[var(--color-muted)]">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3">COD Payment</th>
              <th className="px-4 py-3">Try Before Pay</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[var(--color-muted)]">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-[var(--color-ivory)]/40">
                  <td className="px-4 py-3 font-mono text-xs font-bold">
                    <Link href={`/admin/orders/${o.id}`} className="text-[var(--color-plum)] hover:underline">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.customer_name}</p>
                    <p className="text-xs text-[var(--color-muted)]">{o.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3">{o.shipping_city}</td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase">{o.order_status}</td>
                  <td className="px-4 py-3 text-xs uppercase">{o.payment_status}</td>
                  <td className="px-4 py-3">
                    {o.tbyp_status ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-amber-900">
                        {o.tbyp_status}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--color-muted)]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatPKR(o.total_paisa)}</td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted)]">{formatDatePK(o.created_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
