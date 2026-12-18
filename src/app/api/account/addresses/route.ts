import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, normalizeRows } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/session";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(25),
  addressLine: z.string().trim().min(6).max(300),
  area: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDb();
  const addresses = normalizeRows(
    db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC`).all(user.id)
  );
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid address." },
        { status: 400 }
      );
    }

    const db = getDb();
    if (parsed.data.isDefault) {
      db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(user.id);
    }

    const id = crypto.randomUUID();
    db.prepare(
      `INSERT INTO addresses (id, user_id, label, full_name, phone, address_line, area, city, postal_code, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      user.id,
      parsed.data.label,
      parsed.data.fullName,
      parsed.data.phone,
      parsed.data.addressLine,
      parsed.data.area || null,
      parsed.data.city,
      parsed.data.postalCode || null,
      parsed.data.isDefault ? 1 : 0
    );

    const addresses = normalizeRows(
      db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC`).all(user.id)
    );
    return NextResponse.json({ ok: true, id, addresses }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save address." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Address ID required." }, { status: 400 });

  const db = getDb();
  db.prepare(`DELETE FROM addresses WHERE id = ? AND user_id = ?`).run(id, user.id);
  return NextResponse.json({ ok: true });
}
