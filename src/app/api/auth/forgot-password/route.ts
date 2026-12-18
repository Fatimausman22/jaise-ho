import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRow } from "@/lib/db/client";
import { generateSecureToken, hashPassword, hashToken } from "@/lib/auth/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const requestResetSchema = z.object({
  email: z.string().trim().email("Please enter a valid email."),
});

const confirmResetSchema = z.object({
  token: z.string().min(20),
  newPassword: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`reset:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reset requests. Please wait." }, { status: 429 });
  }

  try {
    const body = await request.json();

    // Step 2: Confirm reset with token
    if (body && typeof body.token === "string") {
      const parsed = confirmResetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid reset request." },
          { status: 400 }
        );
      }

      const db = getDb();
      const rec = normalizeRow<{ id: string; user_id: string; expires_at: string; used_at: string | null }>(
        db
          .prepare(`SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?`)
          .get(hashToken(parsed.data.token))
      );

      if (!rec || rec.used_at || new Date(rec.expires_at).getTime() < Date.now()) {
        return NextResponse.json(
          { error: "Reset token is invalid or has expired." },
          { status: 400 }
        );
      }

      const newHash = hashPassword(parsed.data.newPassword);
      db.prepare(`UPDATE profiles SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`).run(
        newHash,
        rec.user_id
      );
      db.prepare(`UPDATE password_reset_tokens SET used_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`).run(
        rec.id
      );

      return NextResponse.json({
        ok: true,
        message: "Password updated successfully. You may now sign in.",
      });
    }

    // Step 1: Request reset token
    const parsed = requestResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }

    const db = getDb();
    const user = normalizeRow<{ id: string }>(
      db.prepare(`SELECT id FROM profiles WHERE email = ?`).get(parsed.data.email.toLowerCase())
    );

    if (user) {
      const rawToken = generateSecureToken(24);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      db.prepare(
        `INSERT INTO password_reset_tokens (id, token_hash, user_id, expires_at) VALUES (?, ?, ?, ?)`
      ).run(crypto.randomUUID(), hashToken(rawToken), user.id, expiresAt);
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email, a password reset token has been generated. Note: outbound email delivery is not configured in local free-tier dev mode — connect Supabase Auth SMTP in production or contact support.",
    });
  } catch {
    return NextResponse.json({ error: "Could not process reset request." }, { status: 500 });
  }
}
