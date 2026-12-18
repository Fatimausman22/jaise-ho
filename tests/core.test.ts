import { beforeAll, describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { getDb, normalizeRow, resetDbForTests } from "@/lib/db/client";
import { seedDatabase } from "@/lib/db/seed-data";
import { getProducts, getSizeCharts, getSiteSettings } from "@/lib/db/queries";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { findOrCreateCart, getCartSummary } from "@/lib/cart/cart-service";
import { answerCustomerQuestion } from "@/lib/ai/support-engine";
import { formatPKR, inchesToCm, pkrToPaisa } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";

beforeAll(() => {
  process.env.SQLITE_DB_PATH = ":memory:";
  resetDbForTests();
  seedDatabase();
});

describe("Jaise Ho — Core Domain & Currency", () => {
  it("formats PKR consistently from integer paisa", () => {
    expect(pkrToPaisa(2499)).toBe(249900);
    expect(formatPKR(249900)).toBe("Rs. 2,499");
    expect(formatPKR(0)).toBe("Rs. 0");
  });

  it("converts inches to centimetres accurately", () => {
    expect(inchesToCm(23)).toBe(58.4);
    expect(inchesToCm(31)).toBe(78.7);
  });
});

describe("Jaise Ho — Security & Auth Primitives", () => {
  it("hashes passwords with scrypt and verifies securely without storing plaintext", () => {
    const hash = hashPassword("StrongPass123!");
    expect(hash).not.toContain("StrongPass123!");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("StrongPass123!", hash)).toBe(true);
    expect(verifyPassword("WrongPass!", hash)).toBe(false);
  });

  it("enforces rate limits per key", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});

describe("Jaise Ho — Inclusive Sizing (23 inches onwards)", () => {
  it("seeds size charts starting at 23 inches chest and rejects < 23 at DB level", () => {
    const charts = getSizeCharts();
    expect(charts.length).toBeGreaterThanOrEqual(2);
    for (const c of charts) {
      expect(c.rows.length).toBeGreaterThan(0);
      expect(Math.min(...c.rows.map((r) => r.chest_in))).toBe(23);
    }

    const db = getDb();
    expect(() =>
      db
        .prepare(
          `INSERT INTO size_chart_rows (id, size_chart_id, size_label, chest_in) VALUES (?, ?, ?, ?)`
        )
        .run(crypto.randomUUID(), charts[0].id, "INVALID", 20.0)
    ).toThrow();
  });
});

describe("Jaise Ho — Storefront Catalogue & Filters", () => {
  it("filters products by gender, category, size, and PKR price range", () => {
    const all = getProducts();
    expect(all.length).toBeGreaterThanOrEqual(8);

    const womenFestive = getProducts({ gender: "women", category: "women-festive-wear" });
    expect(womenFestive.length).toBeGreaterThanOrEqual(3);
    expect(womenFestive.every((p) => p.gender === "women" && p.category_slug === "women-festive-wear")).toBe(true);

    const menFestive = getProducts({ gender: "men", category: "men-festive-wear" });
    expect(menFestive.length).toBeGreaterThanOrEqual(2);
    expect(menFestive.every((p) => p.gender === "men" && p.category_slug === "men-festive-wear")).toBe(true);

    const under3000 = getProducts({ maxPrice: 3000 });
    expect(under3000.length).toBeGreaterThan(0);
    expect(under3000.every((p) => p.price_paisa <= 300000)).toBe(true);

    const menSize23 = getProducts({ gender: "men", size: "JH-23" });
    expect(menSize23.length).toBeGreaterThan(0);
  });
});

describe("Jaise Ho — Cart Server-Side Totals & Stock Integrity", () => {
  it("calculates subtotal, shipping fee, and free-shipping threshold strictly server-side", () => {
    const db = getDb();
    const settings = getSiteSettings();
    const products = getProducts({ gender: "men" });
    const p = products[0];
    const inStockVariant = p.variants.find((v) => v.stock_qty > 0)!;

    const guestToken = `guest-${crypto.randomUUID()}`;
    const cartId = findOrCreateCart(null, guestToken);
    db.prepare(
      `INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, 1)`
    ).run(crypto.randomUUID(), cartId, p.id, inStockVariant.id);

    const summary = getCartSummary(null, guestToken);
    expect(summary.itemCount).toBe(1);
    expect(summary.subtotalPaisa).toBe(p.price_paisa);
    const expectedShip =
      p.price_paisa >= settings.shipping.freeShippingThresholdPaisa
        ? 0
        : settings.shipping.standardFeePaisa;
    expect(summary.shippingFeePaisa).toBe(expectedShip);
    expect(summary.totalPaisa).toBe(p.price_paisa + expectedShip);
  });

  it("prevents negative stock at the database constraint level", () => {
    const db = getDb();
    const variant = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM product_variants LIMIT 1`).get()
    )!;
    expect(() =>
      db.prepare(`UPDATE product_variants SET stock_qty = -1 WHERE id = ?`).run(variant.id)
    ).toThrow();
  });
});

describe("Jaise Ho — AI Customer-Support Assistant", () => {
  it("answers 23-inch sizing and Try Before You Pay from verified policy", async () => {
    const sizeReply = await answerCustomerQuestion("How does your 23 inch size chart work?");
    expect(sizeReply.answer).toContain("23 inches");
    expect(sizeReply.source).toBe("policy");

    const tbypReply = await answerCustomerQuestion("Tell me about Try Before You Pay");
    expect(tbypReply.answer.toLowerCase()).toContain("courier");
    expect(tbypReply.source).toBe("policy");
  });

  it("never leaks private order status in chat and redirects to verified Track Order", async () => {
    const orderReply = await answerCustomerQuestion("Where is my order JH-20261218-ABC123?");
    expect(orderReply.source).toBe("order_handoff");
    expect(orderReply.suggestedLinks?.some((l) => l.href === "/track-order")).toBe(true);
  });

  it("returns verified live product price from database", async () => {
    const prodReply = await answerCustomerQuestion("Price of Zoya Terracotta Linen Co-ord Set?");
    expect(prodReply.source).toBe("product_lookup");
    expect(prodReply.answer).toContain("Rs. 2,499");
  });

  it("responds honestly when a topic is outside the verified knowledge base", async () => {
    const unknownReply = await answerCustomerQuestion("Do you manufacture spacecraft engines?");
    expect(unknownReply.source).toBe("fallback");
    expect(unknownReply.suggestedLinks?.some((l) => l.href === "/contact")).toBe(true);
  });
});
