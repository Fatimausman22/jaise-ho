import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeRow, withTransaction } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const updateOrderSchema = z.object({
  orderStatus: z
    .enum(["pending", "confirmed", "processing", "dispatched", "delivered", "cancelled", "returned"])
    .optional(),
  paymentStatus: z.enum(["pending", "paid", "refunded", "void"]).optional(),
  note: z.string().trim().max(500).optional(),
  tbypStatus: z
    .enum(["requested", "approved", "unavailable", "completed", "declined"])
    .optional(),
  tbypOutcomeNote: z.string().trim().max(500).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order update." }, { status: 400 });
    }

    const d = parsed.data;
    withTransaction((db) => {
      const existing = normalizeRow<{ id: string; order_status: string }>(
        db.prepare(`SELECT id, order_status FROM orders WHERE id = ?`).get(id)
      );
      if (!existing) throw new Error("NOT_FOUND");

      if (d.orderStatus) {
        db.prepare(
          `UPDATE orders SET order_status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
        ).run(d.orderStatus, id);

        db.prepare(
          `INSERT INTO order_status_history (id, order_id, status, note, changed_by_user_id)
           VALUES (?, ?, ?, ?, ?)`
        ).run(crypto.randomUUID(), id, d.orderStatus, d.note || null, guard.admin.id);
      } else if (d.note) {
        db.prepare(
          `INSERT INTO order_status_history (id, order_id, status, note, changed_by_user_id)
           VALUES (?, ?, ?, ?, ?)`
        ).run(crypto.randomUUID(), id, existing.order_status, d.note, guard.admin.id);
      }

      if (d.paymentStatus) {
        db.prepare(
          `UPDATE orders SET payment_status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
        ).run(d.paymentStatus, id);
      }

      if (d.tbypStatus) {
        db.prepare(
          `UPDATE try_before_pay_requests
           SET status = ?, outcome_note = COALESCE(?, outcome_note), reviewed_by_user_id = ?,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE order_id = ?`
        ).run(d.tbypStatus, d.tbypOutcomeNote ?? null, guard.admin.id, id);
      }
    });

    logAdminAction(guard.admin.id, "order.update", "order", id, d as Record<string, unknown>);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}
