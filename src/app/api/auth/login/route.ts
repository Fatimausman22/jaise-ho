import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow } from "@/lib/db/client";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, getGuestToken } from "@/lib/auth/session";
import { mergeGuestCartToUser } from "@/lib/cart/cart-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const user = normalizeRow<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: "customer" | "admin";
    }>(
      db
        .prepare(`SELECT id, email, password_hash, full_name, role FROM profiles WHERE email = ?`)
        .get(email)
    );

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSession(user.id);
    const guestToken = await getGuestToken();
    mergeGuestCartToUser(user.id, guestToken);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json({ error: "Sign-in failed." }, { status: 500 });
  }
}
