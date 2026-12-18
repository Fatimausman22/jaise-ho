import crypto from "node:crypto";
import { getDb, normalizeRow, normalizeRows } from "@/lib/db/client";
import { getSiteSettings } from "@/lib/db/queries";

export interface CartItemView {
  id: string;
  product_id: string;
  variant_id: string;
  slug: string;
  product_name: string;
  size_label: string;
  color_name: string;
  sku: string;
  image_url: string | null;
  unit_price_paisa: number;
  quantity: number;
  stock_qty: number;
  line_total_paisa: number;
  try_before_pay_eligible: number;
}

export interface CartSummary {
  cartId: string | null;
  items: CartItemView[];
  itemCount: number;
  subtotalPaisa: number;
  shippingFeePaisa: number;
  discountPaisa: number;
  totalPaisa: number;
  freeShippingThresholdPaisa: number;
  hasStockIssue: boolean;
}

export function findOrCreateCart(userId: string | null, guestToken: string | null): string {
  const db = getDb();
  if (userId) {
    const existing = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM carts WHERE user_id = ?`).get(userId)
    );
    if (existing) return existing.id;
    const id = crypto.randomUUID();
    db.prepare(`INSERT INTO carts (id, user_id) VALUES (?, ?)`).run(id, userId);
    return id;
  }
  if (guestToken) {
    const existing = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM carts WHERE guest_token = ?`).get(guestToken)
    );
    if (existing) return existing.id;
    const id = crypto.randomUUID();
    db.prepare(`INSERT INTO carts (id, guest_token) VALUES (?, ?)`).run(id, guestToken);
    return id;
  }
  throw new Error("No user or guest token available for cart.");
}

export function findCartId(userId: string | null, guestToken: string | null): string | null {
  const db = getDb();
  if (userId) {
    const row = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM carts WHERE user_id = ?`).get(userId)
    );
    if (row) return row.id;
  }
  if (guestToken) {
    const row = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM carts WHERE guest_token = ?`).get(guestToken)
    );
    if (row) return row.id;
  }
  return null;
}

export function getCartSummary(userId: string | null, guestToken: string | null): CartSummary {
  const settings = getSiteSettings();
  const cartId = findCartId(userId, guestToken);

  if (!cartId) {
    return {
      cartId: null,
      items: [],
      itemCount: 0,
      subtotalPaisa: 0,
      shippingFeePaisa: 0,
      discountPaisa: 0,
      totalPaisa: 0,
      freeShippingThresholdPaisa: settings.shipping.freeShippingThresholdPaisa,
      hasStockIssue: false,
    };
  }

  const db = getDb();
  const rows = normalizeRows<{
    id: string;
    product_id: string;
    variant_id: string;
    slug: string;
    product_name: string;
    size_label: string;
    color_name: string;
    sku: string;
    image_url: string | null;
    product_price_paisa: number;
    price_override_paisa: number | null;
    quantity: number;
    stock_qty: number;
    try_before_pay_eligible: number;
  }>(
    db
      .prepare(
        `SELECT ci.id, ci.product_id, ci.variant_id, ci.quantity,
                p.slug, p.name as product_name, p.price_paisa as product_price_paisa,
                p.try_before_pay_eligible,
                pv.size_label, pv.color_name, pv.sku, pv.stock_qty, pv.price_override_paisa,
                (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) as image_url
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id AND p.is_published = 1
         JOIN product_variants pv ON pv.id = ci.variant_id AND pv.is_active = 1
         WHERE ci.cart_id = ?
         ORDER BY ci.created_at ASC`
      )
      .all(cartId)
  );

  const items: CartItemView[] = rows.map((r) => {
    const unitPrice = r.price_override_paisa ?? r.product_price_paisa;
    return {
      id: r.id,
      product_id: r.product_id,
      variant_id: r.variant_id,
      slug: r.slug,
      product_name: r.product_name,
      size_label: r.size_label,
      color_name: r.color_name,
      sku: r.sku,
      image_url: r.image_url,
      unit_price_paisa: unitPrice,
      quantity: r.quantity,
      stock_qty: r.stock_qty,
      line_total_paisa: unitPrice * r.quantity,
      try_before_pay_eligible: r.try_before_pay_eligible,
    };
  });

  const subtotalPaisa = items.reduce((s, i) => s + i.line_total_paisa, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shippingFeePaisa =
    items.length === 0
      ? 0
      : subtotalPaisa >= settings.shipping.freeShippingThresholdPaisa
      ? 0
      : settings.shipping.standardFeePaisa;
  const discountPaisa = 0;
  const totalPaisa = Math.max(0, subtotalPaisa + shippingFeePaisa - discountPaisa);
  const hasStockIssue = items.some((i) => i.stock_qty <= 0 || i.quantity > i.stock_qty);

  return {
    cartId,
    items,
    itemCount,
    subtotalPaisa,
    shippingFeePaisa,
    discountPaisa,
    totalPaisa,
    freeShippingThresholdPaisa: settings.shipping.freeShippingThresholdPaisa,
    hasStockIssue,
  };
}

export function mergeGuestCartToUser(userId: string, guestToken: string | null): void {
  if (!guestToken) return;
  const db = getDb();
  const guestCart = normalizeRow<{ id: string }>(
    db.prepare(`SELECT id FROM carts WHERE guest_token = ?`).get(guestToken)
  );
  if (!guestCart) return;

  const userCartId = findOrCreateCart(userId, null);
  const guestItems = normalizeRows<{ product_id: string; variant_id: string; quantity: number }>(
    db.prepare(`SELECT product_id, variant_id, quantity FROM cart_items WHERE cart_id = ?`).all(guestCart.id)
  );

  for (const item of guestItems) {
    const existing = normalizeRow<{ id: string; quantity: number }>(
      db
        .prepare(`SELECT id, quantity FROM cart_items WHERE cart_id = ? AND variant_id = ?`)
        .get(userCartId, item.variant_id)
    );
    if (existing) {
      db.prepare(`UPDATE cart_items SET quantity = ? WHERE id = ?`).run(
        existing.quantity + item.quantity,
        existing.id
      );
    } else {
      db.prepare(
        `INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, ?)`
      ).run(crypto.randomUUID(), userCartId, item.product_id, item.variant_id, item.quantity);
    }
  }

  db.prepare(`DELETE FROM carts WHERE id = ?`).run(guestCart.id);
}
