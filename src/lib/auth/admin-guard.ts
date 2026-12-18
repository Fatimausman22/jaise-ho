import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser, type AuthUser } from "./session";
import { getDb } from "@/lib/db/client";

export async function assertAdminApi(): Promise<
  { ok: true; admin: AuthUser } | { ok: false; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (user.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Admin authorization required." }, { status: 403 }),
    };
  }
  return { ok: true, admin: user };
}

export function logAdminAction(
  adminUserId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details?: Record<string, unknown>
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO admin_audit_logs (id, admin_user_id, action, entity_type, entity_id, details_json)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    adminUserId,
    action,
    entityType,
    entityId,
    details ? JSON.stringify(details) : null
  );
}
