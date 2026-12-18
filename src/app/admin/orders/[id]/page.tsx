import { notFound } from "next/navigation";
import { getDb, normalizeRow, normalizeRows } from "@/lib/db/client";
import { AdminOrderDetailClient } from "@/components/admin/AdminOrderDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();

  const order = normalizeRow<{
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
  }>(db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id));

  if (!order) notFound();

  const items = normalizeRows<{
    id: string;
    product_name: string;
    variant_sku: string;
    size_label: string;
    color_name: string;
    quantity: number;
    line_total_paisa: number;
  }>(db.prepare(`SELECT * FROM order_items WHERE order_id = ?`).all(id));

  const history = normalizeRows<{ id: string; status: string; note: string | null; created_at: string }>(
    db.prepare(`SELECT id, status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at DESC`).all(id)
  );

  const tbyp = normalizeRow<{ id: string; status: string; city: string; area: string | null; outcome_note: string | null }>(
    db.prepare(`SELECT id, status, city, area, outcome_note FROM try_before_pay_requests WHERE order_id = ?`).get(id)
  );

  return <AdminOrderDetailClient order={order} items={items} history={history} tbyp={tbyp} />;
}
