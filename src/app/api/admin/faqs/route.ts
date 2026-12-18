import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const faqSchema = z.object({
  category: z.string().trim().min(2).max(80),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(2000),
  keywords: z.string().trim().max(300).default(""),
  isPublished: z.boolean().default(true),
});

export async function POST(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json();
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid FAQ." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const d = parsed.data;
  const db = getDb();
  db.prepare(
    `INSERT INTO faqs (id, category, question, answer, keywords, sort_order, is_published)
     VALUES (?, ?, ?, ?, ?, 50, ?)`
  ).run(id, d.category, d.question, d.answer, d.keywords, d.isPublished ? 1 : 0);

  logAdminAction(guard.admin.id, "faq.create", "faq", id, { question: d.question });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function DELETE(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "FAQ ID required." }, { status: 400 });

  const db = getDb();
  db.prepare(`DELETE FROM faqs WHERE id = ?`).run(id);
  logAdminAction(guard.admin.id, "faq.delete", "faq", id);
  return NextResponse.json({ ok: true });
}
