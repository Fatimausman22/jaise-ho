import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const stockSchema = z.object({
  variantId: z.string().min(1),
  stockQty: z.number().int().min(0).max(10000),
});

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = stockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid stock value." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(`UPDATE product_variants SET stock_qty = ? WHERE id = ?`).run(
      parsed.data.stockQty,
      parsed.data.variantId
    );
    logAdminAction(guard.admin.id, "inventory.update", "variant", parsed.data.variantId, {
      stockQty: parsed.data.stockQty,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update stock." }, { status: 500 });
  }
}
