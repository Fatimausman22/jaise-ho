import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const updateSettingSchema = z.object({
  key: z.enum(["announcement", "shipping", "tryBeforePay", "contact", "policies", "payments"]),
  value: z.record(z.unknown()),
});

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = updateSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO site_settings (key, value_json, updated_at)
       VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
    ).run(parsed.data.key, JSON.stringify(parsed.data.value));

    logAdminAction(guard.admin.id, "settings.update", "site_settings", parsed.data.key);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save settings." }, { status: 500 });
  }
}
