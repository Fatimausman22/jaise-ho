import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, normalizeRow } from "@/lib/db/client";
import { generateSecureToken, hashToken } from "./password";

export const SESSION_COOKIE_NAME = "jaise_ho_session";
export const GUEST_CART_COOKIE_NAME = "jaise_ho_guest_cart";
const SESSION_TTL_DAYS = 14;

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: "customer" | "admin";
  created_at: string;
}

export async function createSession(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    `INSERT INTO sessions (id, token_hash, user_id, expires_at) VALUES (?, ?, ?, ?)`
  ).run(crypto.randomUUID(), tokenHash, userId, expiresAt);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });

  return rawToken;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const db = getDb();
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(rawToken));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const db = getDb();
    const row = db
      .prepare(
        `SELECT p.id, p.email, p.full_name, p.phone, p.role, p.created_at, s.expires_at
         FROM sessions s
         JOIN profiles p ON p.id = s.user_id
         WHERE s.token_hash = ?`
      )
      .get(hashToken(rawToken));

    const record = normalizeRow<AuthUser & { expires_at: string }>(row);
    if (!record) return null;

    if (new Date(record.expires_at).getTime() < Date.now()) {
      db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(rawToken));
      return null;
    }

    return {
      id: record.id,
      email: record.email,
      full_name: record.full_name,
      phone: record.phone,
      role: record.role,
      created_at: record.created_at,
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function getOrCreateGuestToken(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;
  if (existing) return existing;

  const fresh = generateSecureToken(24);
  cookieStore.set(GUEST_CART_COOKIE_NAME, fresh, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return fresh;
}

export async function getGuestToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(GUEST_CART_COOKIE_NAME)?.value || null;
}
