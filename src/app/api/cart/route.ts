import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow } from "@/lib/db/client";
import { getCurrentUser, getGuestToken, getOrCreateGuestToken } from "@/lib/auth/session";
import { findOrCreateCart, getCartSummary } from "@/lib/cart/cart-service";

const addItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

const updateItemSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

export async function GET() {
  const user = await getCurrentUser();
  const guestToken = await getGuestToken();
  const summary = getCartSummary(user?.id ?? null, guestToken);
  return NextResponse.json(summary);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = addItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item data." }, { status: 400 });
    }

    const db = getDb();
    const variant = normalizeRow<{
      id: string;
      product_id: string;
      stock_qty: number;
      is_active: number;
      is_published: number;
    }>(
      db
        .prepare(
          `SELECT pv.id, pv.product_id, pv.stock_qty, pv.is_active, p.is_published
           FROM product_variants pv
           JOIN products p ON p.id = pv.product_id
           WHERE pv.id = ? AND pv.product_id = ?`
        )
        .get(parsed.data.variantId, parsed.data.productId)
    );

    if (!variant || !variant.is_active || !variant.is_published) {
      return NextResponse.json({ error: "Selected variant is unavailable." }, { status: 404 });
    }
    if (variant.stock_qty <= 0) {
      return NextResponse.json({ error: "This size/colour is currently out of stock." }, { status: 409 });
    }

    const user = await getCurrentUser();
    const guestToken = user ? null : await getOrCreateGuestToken();
    const cartId = findOrCreateCart(user?.id ?? null, guestToken);

    const existing = normalizeRow<{ id: string; quantity: number }>(
      db
        .prepare(`SELECT id, quantity FROM cart_items WHERE cart_id = ? AND variant_id = ?`)
        .get(cartId, variant.id)
    );

    const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (nextQty > variant.stock_qty) {
      return NextResponse.json(
        { error: `Only ${variant.stock_qty} unit(s) available in stock.` },
        { status: 409 }
      );
    }

    if (existing) {
      db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ?`).run(nextQty, existing.id);
    } else {
      db.prepare(
        `INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, ?)`
      ).run(crypto.randomUUID(), cartId, variant.product_id, variant.id, nextQty);
    }

    const summary = getCartSummary(user?.id ?? null, guestToken);
    return NextResponse.json(summary);
  } catch {
    return NextResponse.json({ error: "Could not add item to bag." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = updateItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    const user = await getCurrentUser();
    const guestToken = await getGuestToken();
    const summaryBefore = getCartSummary(user?.id ?? null, guestToken);
    if (!summaryBefore.cartId) {
      return NextResponse.json({ error: "Cart not found." }, { status: 404 });
    }

    const item = summaryBefore.items.find((i) => i.id === parsed.data.itemId);
    if (!item) {
      return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    }

    const db = getDb();
    if (parsed.data.quantity <= 0) {
      db.prepare(`DELETE FROM cart_items WHERE id = ? AND cart_id = ?`).run(
        item.id,
        summaryBefore.cartId
      );
    } else {
      if (parsed.data.quantity > item.stock_qty) {
        return NextResponse.json(
          { error: `Only ${item.stock_qty} unit(s) available.` },
          { status: 409 }
        );
      }
      db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ? AND cart_id = ?`).run(
        parsed.data.quantity,
        item.id,
        summaryBefore.cartId
      );
    }

    const summary = getCartSummary(user?.id ?? null, guestToken);
    return NextResponse.json(summary);
  } catch {
    return NextResponse.json({ error: "Could not update cart." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId");
  const user = await getCurrentUser();
  const guestToken = await getGuestToken();
  const summaryBefore = getCartSummary(user?.id ?? null, guestToken);

  if (summaryBefore.cartId && itemId) {
    const db = getDb();
    db.prepare(`DELETE FROM cart_items WHERE id = ? AND cart_id = ?`).run(
      itemId,
      summaryBefore.cartId
    );
  }

  return NextResponse.json(getCartSummary(user?.id ?? null, guestToken));
}
