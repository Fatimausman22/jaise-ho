import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow, normalizeRows } from "@/lib/db/client";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(5, "Order number is required.").max(40),
  verification: z.string().trim().min(5, "Phone number or email used at checkout is required.").max(120),
});

function normalizeDigits(s: string): string {
  return s.replace(/\D/g, "");
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track-order:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking lookups. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const db = getDb();
    const order = normalizeRow<{
      id: string;
      order_number: string;
      customer_name: string;
      customer_phone: string;
      customer_email: string | null;
      shipping_city: string;
      payment_method: string;
      payment_status: string;
      order_status: string;
      subtotal_paisa: number;
      shipping_fee_paisa: number;
      total_paisa: number;
      created_at: string;
    }>(
      db
        .prepare(
          `SELECT id, order_number, customer_name, customer_phone, customer_email,
                  shipping_city, payment_method, payment_status, order_status,
                  subtotal_paisa, shipping_fee_paisa, total_paisa, created_at
           FROM orders WHERE UPPER(order_number) = UPPER(?)`
        )
        .get(parsed.data.orderNumber)
    );

    if (!order) {
      return NextResponse.json(
        { error: "No order found matching those details." },
        { status: 404 }
      );
    }

    const v = parsed.data.verification.trim().toLowerCase();
    const vDigits = normalizeDigits(v);
    const phoneDigits = normalizeDigits(order.customer_phone);

    const emailMatch = order.customer_email && order.customer_email.toLowerCase() === v;
    const phoneMatch =
      vDigits.length >= 7 &&
      phoneDigits.length >= 7 &&
      (phoneDigits === vDigits || phoneDigits.endsWith(vDigits.slice(-10)));

    if (!emailMatch && !phoneMatch) {
      return NextResponse.json(
        { error: "No order found matching those details." },
        { status: 404 }
      );
    }

    const items = normalizeRows<{
      product_name: string;
      size_label: string;
      color_name: string;
      quantity: number;
      line_total_paisa: number;
    }>(
      db
        .prepare(
          `SELECT product_name, size_label, color_name, quantity, line_total_paisa
           FROM order_items WHERE order_id = ?`
        )
        .all(order.id)
    );

    const history = normalizeRows<{ status: string; note: string | null; created_at: string }>(
      db
        .prepare(
          `SELECT status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC`
        )
        .all(order.id)
    );

    const tbyp = normalizeRow<{ status: string; outcome_note: string | null; city: string }>(
      db
        .prepare(`SELECT status, outcome_note, city FROM try_before_pay_requests WHERE order_id = ?`)
        .get(order.id)
    );

    return NextResponse.json({
      ok: true,
      order: {
        order_number: order.order_number,
        customer_name: order.customer_name,
        shipping_city: order.shipping_city,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        order_status: order.order_status,
        subtotal_paisa: order.subtotal_paisa,
        shipping_fee_paisa: order.shipping_fee_paisa,
        total_paisa: order.total_paisa,
        created_at: order.created_at,
      },
      items,
      history,
      tryBeforePay: tbyp,
    });
  } catch {
    return NextResponse.json({ error: "Could not look up order." }, { status: 500 });
  }
}
