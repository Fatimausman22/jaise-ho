import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeRow, withTransaction } from "@/lib/db/client";
import { getSiteSettings } from "@/lib/db/queries";
import { getCurrentUser, getGuestToken } from "@/lib/auth/session";
import { getCartSummary } from "@/lib/cart/cart-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required.").max(120),
  customerPhone: z
    .string()
    .trim()
    .min(10, "Valid Pakistani phone number is required.")
    .max(25),
  customerEmail: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  shippingAddress: z.string().trim().min(8, "Complete delivery address is required.").max(300),
  shippingArea: z.string().trim().max(120).optional().or(z.literal("")),
  shippingCity: z.string().trim().min(2, "City is required.").max(80),
  shippingPostalCode: z.string().trim().max(20).optional().or(z.literal("")),
  orderNotes: z.string().trim().max(500).optional().or(z.literal("")),
  paymentMethod: z.enum(["COD", "JAZZCASH", "EASYPAISA", "BANK_TRANSFER"]),
  paymentReference: z.string().trim().max(120).optional().or(z.literal("")),
  requestTryBeforePay: z.boolean().optional().default(false),
  tryBeforePayPolicyAccepted: z.boolean().optional().default(false),
});

function generateOrderNumber(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `JH-${ymd}-${rand}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your delivery details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (
      input.paymentMethod !== "COD" &&
      (!input.paymentReference || input.paymentReference.trim().length < 4)
    ) {
      return NextResponse.json(
        {
          error:
            "Please enter your JazzCash, EasyPaisa, or Bank Transfer Transaction ID / Reference.",
        },
        { status: 400 }
      );
    }
    if (input.requestTryBeforePay && !input.tryBeforePayPolicyAccepted) {
      return NextResponse.json(
        { error: "Please acknowledge the Try Before You Pay eligibility policy before requesting it." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const guestToken = await getGuestToken();
    const cart = getCartSummary(user?.id ?? null, guestToken);

    if (!cart.cartId || cart.items.length === 0) {
      return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    }

    const settings = getSiteSettings();

    const result = withTransaction((db) => {
      // Re-verify every item's live price and stock inside the transaction
      let subtotalPaisa = 0;
      const verifiedLines: {
        productId: string;
        variantId: string;
        productName: string;
        sku: string;
        sizeLabel: string;
        colorName: string;
        unitPricePaisa: number;
        quantity: number;
        lineTotalPaisa: number;
      }[] = [];

      for (const item of cart.items) {
        const live = normalizeRow<{
          id: string;
          stock_qty: number;
          price_override_paisa: number | null;
          product_price_paisa: number;
          product_name: string;
          sku: string;
          size_label: string;
          color_name: string;
          is_active: number;
          is_published: number;
        }>(
          db
            .prepare(
              `SELECT pv.id, pv.stock_qty, pv.price_override_paisa, pv.sku, pv.size_label, pv.color_name, pv.is_active,
                      p.price_paisa as product_price_paisa, p.name as product_name, p.is_published
               FROM product_variants pv
               JOIN products p ON p.id = pv.product_id
               WHERE pv.id = ?`
            )
            .get(item.variant_id)
        );

        if (!live || !live.is_active || !live.is_published) {
          throw new Error(`STOCK:${item.product_name} (${item.size_label}) is no longer available.`);
        }
        if (live.stock_qty < item.quantity) {
          throw new Error(
            `STOCK:Insufficient stock for ${live.product_name} (${live.size_label}). Only ${live.stock_qty} left.`
          );
        }

        // Atomic stock reservation/decrement
        const updated = db
          .prepare(
            `UPDATE product_variants SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?`
          )
          .run(item.quantity, live.id, item.quantity);

        if (updated.changes === 0) {
          throw new Error(`STOCK:Stock changed for ${live.product_name}. Please review your bag.`);
        }

        const unitPricePaisa = live.price_override_paisa ?? live.product_price_paisa;
        const lineTotalPaisa = unitPricePaisa * item.quantity;
        subtotalPaisa += lineTotalPaisa;

        verifiedLines.push({
          productId: item.product_id,
          variantId: live.id,
          productName: live.product_name,
          sku: live.sku,
          sizeLabel: live.size_label,
          colorName: live.color_name,
          unitPricePaisa,
          quantity: item.quantity,
          lineTotalPaisa,
        });
      }

      const shippingFeePaisa =
        subtotalPaisa >= settings.shipping.freeShippingThresholdPaisa
          ? 0
          : settings.shipping.standardFeePaisa;
      const discountPaisa = 0;
      const totalPaisa = subtotalPaisa + shippingFeePaisa - discountPaisa;

      const orderId = crypto.randomUUID();
      const orderNumber = generateOrderNumber();

      db.prepare(
        `INSERT INTO orders
         (id, order_number, user_id, customer_name, customer_phone, customer_email,
          shipping_address, shipping_area, shipping_city, shipping_postal_code, order_notes,
          payment_method, payment_reference, payment_status, order_status,
          subtotal_paisa, shipping_fee_paisa, discount_paisa, total_paisa, currency)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, 'PKR')`
      ).run(
        orderId,
        orderNumber,
        user?.id ?? null,
        input.customerName,
        input.customerPhone,
        input.customerEmail ? input.customerEmail.toLowerCase() : null,
        input.shippingAddress,
        input.shippingArea || null,
        input.shippingCity,
        input.shippingPostalCode || null,
        input.orderNotes || null,
        input.paymentMethod,
        input.paymentReference ? input.paymentReference.trim() : null,
        subtotalPaisa,
        shippingFeePaisa,
        discountPaisa,
        totalPaisa
      );

      const insertItem = db.prepare(
        `INSERT INTO order_items
         (id, order_id, product_id, variant_id, product_name, variant_sku, size_label, color_name,
          unit_price_paisa, quantity, line_total_paisa)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const line of verifiedLines) {
        insertItem.run(
          crypto.randomUUID(),
          orderId,
          line.productId,
          line.variantId,
          line.productName,
          line.sku,
          line.sizeLabel,
          line.colorName,
          line.unitPricePaisa,
          line.quantity,
          line.lineTotalPaisa
        );
      }

      const historyNote =
        input.paymentMethod === "COD"
          ? "COD order placed by customer."
          : `${input.paymentMethod.replace("_", " ")} order placed (Ref: ${input.paymentReference?.trim() || "N/A"}) — awaiting payment verification.`;

      db.prepare(
        `INSERT INTO order_status_history (id, order_id, status, note, changed_by_user_id)
         VALUES (?, ?, 'pending', ?, ?)`
      ).run(crypto.randomUUID(), orderId, historyNote, user?.id ?? null);

      let tbypStatus: string | null = null;
      if (input.requestTryBeforePay) {
        const cityEligible =
          settings.tryBeforePay.enabled &&
          settings.tryBeforePay.eligibleCities.some(
            (c) => c.toLowerCase() === input.shippingCity.toLowerCase()
          );

        tbypStatus = cityEligible ? "requested" : "unavailable";
        db.prepare(
          `INSERT INTO try_before_pay_requests
           (id, order_id, status, city, area, policy_acknowledged, outcome_note)
           VALUES (?, ?, ?, ?, ?, 1, ?)`
        ).run(
          crypto.randomUUID(),
          orderId,
          tbypStatus,
          input.shippingCity,
          input.shippingArea || null,
          cityEligible
            ? "Pending courier partner & area confirmation by Jaise Ho team."
            : "City is currently outside configured Try Before You Pay delivery zones."
        );
      }

      // Clear cart
      db.prepare(`DELETE FROM cart_items WHERE cart_id = ?`).run(cart.cartId);

      return { orderId, orderNumber, totalPaisa, tbypStatus };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.startsWith("STOCK:")) {
      return NextResponse.json({ error: msg.slice(6) }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Could not complete checkout. Please try again." },
      { status: 500 }
    );
  }
}
