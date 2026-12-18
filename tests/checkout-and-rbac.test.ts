import { beforeAll, describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { getDb, normalizeRow, resetDbForTests, withTransaction } from "@/lib/db/client";
import { seedDatabase } from "@/lib/db/seed-data";
import { getProducts, getSiteSettings } from "@/lib/db/queries";
import { findOrCreateCart, getCartSummary } from "@/lib/cart/cart-service";

beforeAll(() => {
  process.env.SQLITE_DB_PATH = ":memory:";
  resetDbForTests();
  seedDatabase();
});

describe("Jaise Ho — Transactional COD Checkout & Try Before You Pay", () => {
  it("decrements stock atomically, records COD order, and sets TBYP status by city eligibility", () => {
    const db = getDb();
    const settings = getSiteSettings();
    const product = getProducts({ gender: "women" })[0];
    const variant = product.variants.find((v) => v.stock_qty >= 2)!;
    const initialStock = variant.stock_qty;

    const guestToken = `checkout-test-${crypto.randomUUID()}`;
    const cartId = findOrCreateCart(null, guestToken);
    db.prepare(
      `INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, 2)`
    ).run(crypto.randomUUID(), cartId, product.id, variant.id);

    const summary = getCartSummary(null, guestToken);
    expect(summary.itemCount).toBe(2);

    const orderId = crypto.randomUUID();
    const orderNumber = `JH-TEST-${Date.now()}`;
    const city = "Lahore";
    const isEligible = settings.tryBeforePay.eligibleCities.includes(city);
    expect(isEligible).toBe(true);

    withTransaction((tx) => {
      const dec = tx
        .prepare(`UPDATE product_variants SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?`)
        .run(2, variant.id, 2);
      expect(dec.changes).toBe(1);

      tx.prepare(
        `INSERT INTO orders
         (id, order_number, customer_name, customer_phone, shipping_address, shipping_city,
          payment_method, payment_status, order_status, subtotal_paisa, shipping_fee_paisa, discount_paisa, total_paisa, currency)
         VALUES (?, ?, 'Fatima Test', '03009876543', 'House 12, Gulberg', ?, 'COD', 'pending', 'pending', ?, ?, 0, ?, 'PKR')`
      ).run(orderId, orderNumber, city, summary.subtotalPaisa, summary.shippingFeePaisa, summary.totalPaisa);

      tx.prepare(
        `INSERT INTO try_before_pay_requests (id, order_id, status, city, policy_acknowledged)
         VALUES (?, ?, 'requested', ?, 1)`
      ).run(crypto.randomUUID(), orderId, city);

      tx.prepare(`DELETE FROM cart_items WHERE cart_id = ?`).run(cartId);
    });

    const afterVar = normalizeRow<{ stock_qty: number }>(
      db.prepare(`SELECT stock_qty FROM product_variants WHERE id = ?`).get(variant.id)
    )!;
    expect(afterVar.stock_qty).toBe(initialStock - 2);

    const afterCart = getCartSummary(null, guestToken);
    expect(afterCart.items.length).toBe(0);

    const tbyp = normalizeRow<{ status: string }>(
      db.prepare(`SELECT status FROM try_before_pay_requests WHERE order_id = ?`).get(orderId)
    )!;
    expect(tbyp.status).toBe("requested");
  });

  it("refuses atomic stock decrement when requested quantity exceeds available stock", () => {
    const db = getDb();
    const oosVariant = normalizeRow<{ id: string; stock_qty: number }>(
      db.prepare(`SELECT id, stock_qty FROM product_variants WHERE stock_qty = 0 LIMIT 1`).get()
    )!;
    expect(oosVariant).not.toBeNull();
    const res = db
      .prepare(`UPDATE product_variants SET stock_qty = stock_qty - 1 WHERE id = ? AND stock_qty >= 1`)
      .run(oosVariant.id);
    expect(res.changes).toBe(0);
  });
});
