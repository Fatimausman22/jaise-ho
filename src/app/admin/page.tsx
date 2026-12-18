import Link from "next/link";
import { getDb, normalizeRows } from "@/lib/db/client";
import { formatDatePK, formatPKR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  const db = getDb();

  const totalOrders = (db.prepare(`SELECT COUNT(*) as c FROM orders`).get() as { c: number }).c;
  const pendingOrders = (
    db.prepare(`SELECT COUNT(*) as c FROM orders WHERE order_status IN ('pending', 'confirmed', 'processing')`).get() as { c: number }
  ).c;
  const completedRevenue = (
    db
      .prepare(
        `SELECT COALESCE(SUM(total_paisa), 0) as s FROM orders WHERE payment_status = 'paid' OR order_status = 'delivered'`
      )
      .get() as { s: number }
  ).s;
  const lowStockCount = (
    db.prepare(`SELECT COUNT(*) as c FROM product_variants WHERE is_active = 1 AND stock_qty <= 3`).get() as { c: number }
  ).c;
  const newCollabs = (
    db.prepare(`SELECT COUNT(*) as c FROM collaboration_submissions WHERE status = 'new'`).get() as { c: number }
  ).c;

  const recentOrders = normalizeRows<{
    id: string;
    order_number: string;
    customer_name: string;
    shipping_city: string;
    order_status: string;
    total_paisa: number;
    created_at: string;
  }>(
    db
      .prepare(
        `SELECT id, order_number, customer_name, shipping_city, order_status, total_paisa, created_at
         FROM orders ORDER BY created_at DESC LIMIT 8`
      )
      .all()
  );

  const cards = [
    { label: "Total Orders", value: String(totalOrders), href: "/admin/orders" },
    { label: "Pending / Active Orders", value: String(pendingOrders), href: "/admin/orders" },
    {
      label: "Paid / Delivered COD Revenue",
      value: formatPKR(completedRevenue),
      href: "/admin/orders",
    },
    { label: "Low-Stock Variants (≤3)", value: String(lowStockCount), href: "/admin/inventory" },
    { label: "New Collaborations", value: String(newCollabs), href: "/admin/collaborations" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
            Store Overview
          </h1>
          <p className="text-xs text-[var(--color-muted)]">
            Revenue counts paid/delivered orders only (uncollected COD pending orders excluded).
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-[var(--color-terracotta)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--color-terracotta-dark)]"
        >
          + Add New Product
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-[var(--color-border)] bg-white p-5 transition hover:border-[var(--color-plum)]"
          >
            <p className="text-xs text-[var(--color-muted)]">{c.label}</p>
            <p className="mt-2 font-editorial text-2xl font-bold text-[var(--color-plum)]">
              {c.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Recent Orders
          </h2>
          <Link href="/admin/orders" className="text-xs font-semibold text-[var(--color-plum)] hover:underline">
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--color-muted)]">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-muted)]">
                <tr>
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">City</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Total (PKR)</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">
                      <Link href={`/admin/orders/${o.id}`} className="text-[var(--color-plum)] hover:underline">
                        {o.order_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{o.customer_name}</td>
                    <td className="py-3 pr-4">{o.shipping_city}</td>
                    <td className="py-3 pr-4 uppercase text-xs font-semibold">{o.order_status}</td>
                    <td className="py-3 pr-4 font-semibold">{formatPKR(o.total_paisa)}</td>
                    <td className="py-3 text-xs text-[var(--color-muted)]">{formatDatePK(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
