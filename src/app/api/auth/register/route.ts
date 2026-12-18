import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow } from "@/lib/db/client";
import { hashPassword } from "@/lib/auth/password";
import { createSession, getGuestToken } from "@/lib/auth/session";
import { mergeGuestCartToUser } from "@/lib/cart/cart-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration fields." },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM profiles WHERE email = ?`).get(email)
    );
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(parsed.data.password);
    db.prepare(
      `INSERT INTO profiles (id, email, password_hash, full_name, phone, role)
       VALUES (?, ?, ?, ?, ?, 'customer')`
    ).run(userId, email, passwordHash, parsed.data.fullName, parsed.data.phone || null);

    await createSession(userId);
    const guestToken = await getGuestToken();
    mergeGuestCartToUser(userId, guestToken);

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: userId,
          email,
          full_name: parsed.data.fullName,
          role: "customer",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
