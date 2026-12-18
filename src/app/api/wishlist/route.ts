import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow, normalizeRows } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/session";

const toggleSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const items = normalizeRows(
    db
      .prepare(
        `SELECT wi.product_id, p.slug, p.name, p.price_paisa,
                (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) as image_url
         FROM wishlists w
         JOIN wishlist_items wi ON wi.wishlist_id = w.id
         JOIN products p ON p.id = wi.product_id AND p.is_published = 1
         WHERE w.user_id = ?
         ORDER BY wi.created_at DESC`
      )
      .all(user.id)
  );
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to use wishlist." }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid product." }, { status: 400 });

    const db = getDb();
    let wl = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM wishlists WHERE user_id = ?`).get(user.id)
    );
    if (!wl) {
      const id = crypto.randomUUID();
      db.prepare(`INSERT INTO wishlists (id, user_id) VALUES (?, ?)`).run(id, user.id);
      wl = { id };
    }

    const existing = normalizeRow<{ id: string }>(
      db
        .prepare(`SELECT id FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?`)
        .get(wl.id, parsed.data.productId)
    );

    if (existing) {
      db.prepare(`DELETE FROM wishlist_items WHERE id = ?`).run(existing.id);
      return NextResponse.json({ ok: true, wishlisted: false });
    } else {
      db.prepare(
        `INSERT INTO wishlist_items (id, wishlist_id, product_id) VALUES (?, ?, ?)`
      ).run(crypto.randomUUID(), wl.id, parsed.data.productId);
      return NextResponse.json({ ok: true, wishlisted: true });
    }
  } catch {
    return NextResponse.json({ error: "Could not update wishlist." }, { status: 500 });
  }
}
