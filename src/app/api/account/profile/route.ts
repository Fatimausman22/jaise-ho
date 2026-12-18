import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/session";

const profilePatchSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = profilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile fields." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE profiles SET full_name = ?, phone = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).run(parsed.data.fullName, parsed.data.phone || null, user.id);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update profile." }, { status: 500 });
  }
}
