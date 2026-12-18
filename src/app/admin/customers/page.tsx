import { getDb, normalizeRows } from "@/lib/db/client";
import { formatDatePK } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminCustomersPage() {
  const db = getDb();
  const customers = normalizeRows<{
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
    role: string;
    created_at: string;
    order_count: number;
  }>(
    db
      .prepare(
        `SELECT p.id, p.full_name, p.email, p.phone, p.role, p.created_at,
                (SELECT COUNT(*) FROM orders o WHERE o.user_id = p.id) as order_count
         FROM profiles p
         ORDER BY p.created_at DESC`
      )
      .all()
  );

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Customers ({customers.length})
      </h1>
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-xs uppercase text-[var(--color-muted)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-medium">{c.full_name}</td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.phone || "—"}</td>
                <td className="px-4 py-3 text-xs uppercase font-semibold">{c.role}</td>
                <td className="px-4 py-3">{c.order_count}</td>
                <td className="px-4 py-3 text-xs text-[var(--color-muted)]">{formatDatePK(c.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
