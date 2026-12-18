import { getDb, normalizeRows } from "@/lib/db/client";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export const dynamic = "force-dynamic";

export default function AdminInventoryPage() {
  const db = getDb();
  const variants = normalizeRows<{
    id: string;
    sku: string;
    product_name: string;
    size_label: string;
    color_name: string;
    stock_qty: number;
  }>(
    db
      .prepare(
        `SELECT pv.id, pv.sku, pv.size_label, pv.color_name, pv.stock_qty, p.name as product_name
         FROM product_variants pv
         JOIN products p ON p.id = pv.product_id
         WHERE pv.is_active = 1
         ORDER BY pv.stock_qty ASC, p.name ASC`
      )
      .all()
  );

  return <AdminInventoryClient initialVariants={variants} />;
}
