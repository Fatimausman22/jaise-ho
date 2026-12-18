import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";
import { slugify } from "@/lib/utils";

const createCatSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  collectionType: z.enum(["western", "festive", "other"]).default("other"),
});

const patchCatSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function POST(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = createCatSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid category." }, { status: 400 });

    const id = crypto.randomUUID();
    const slug = slugify(parsed.data.name);
    const db = getDb();
    db.prepare(
      `INSERT INTO categories (id, slug, name, description, collection_type, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, 10, 1)`
    ).run(id, slug, parsed.data.name, parsed.data.description || null, parsed.data.collectionType);

    logAdminAction(guard.admin.id, "category.create", "category", id, { name: parsed.data.name, slug });
    return NextResponse.json({ ok: true, id, slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create category (slug may already exist)." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json();
  const parsed = patchCatSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input." }, { status: 400 });

  const db = getDb();
  db.prepare(`UPDATE categories SET is_active = ? WHERE id = ?`).run(
    parsed.data.isActive ? 1 : 0,
    parsed.data.id
  );
  logAdminAction(guard.admin.id, "category.toggle", "category", parsed.data.id, parsed.data);
  return NextResponse.json({ ok: true });
}
