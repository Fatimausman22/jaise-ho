import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const patchCollabSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["new", "in_review", "need_more_info", "accepted", "declined", "archived"]),
  internalNotes: z.string().trim().max(2000).optional(),
  publicCreditName: z.string().trim().max(160).optional(),
  licenseTermsRecorded: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = patchCollabSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid collaboration update." }, { status: 400 });
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `UPDATE collaboration_submissions
       SET status = ?,
           internal_notes = COALESCE(?, internal_notes),
           public_credit_name = COALESCE(?, public_credit_name),
           license_terms_recorded = COALESCE(?, license_terms_recorded),
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`
    ).run(
      d.status,
      d.internalNotes ?? null,
      d.publicCreditName ?? null,
      typeof d.licenseTermsRecorded === "boolean" ? (d.licenseTermsRecorded ? 1 : 0) : null,
      d.id
    );

    logAdminAction(guard.admin.id, "collaboration.update", "collaboration", d.id, d as Record<string, unknown>);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update submission." }, { status: 500 });
  }
}
