import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";

const addRowSchema = z.object({
  sizeChartId: z.string().min(1),
  sizeLabel: z.string().trim().min(1).max(30),
  chestIn: z.number().min(23, "Chest measurement must be 23 inches or greater."),
  waistIn: z.number().positive().nullable().optional(),
  hipIn: z.number().positive().nullable().optional(),
  shoulderIn: z.number().positive().nullable().optional(),
  sleeveIn: z.number().positive().nullable().optional(),
  lengthIn: z.number().positive().nullable().optional(),
  notes: z.string().trim().max(120).optional().or(z.literal("")),
});

const patchChartSchema = z.object({
  chartId: z.string().min(1),
  measurementMethod: z.enum(["finished_garment", "body"]),
  conventionConfirmed: z.boolean(),
});

export async function POST(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json();
  const parsed = addRowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid size row." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const db = getDb();
  db.prepare(
    `INSERT INTO size_chart_rows
     (id, size_chart_id, size_label, chest_in, waist_in, hip_in, shoulder_in, sleeve_in, length_in, notes, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 99)`
  ).run(
    id,
    d.sizeChartId,
    d.sizeLabel,
    d.chestIn,
    d.waistIn ?? null,
    d.hipIn ?? null,
    d.shoulderIn ?? null,
    d.sleeveIn ?? null,
    d.lengthIn ?? null,
    d.notes || null
  );

  logAdminAction(guard.admin.id, "size_chart.add_row", "size_chart", d.sizeChartId, d as Record<string, unknown>);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json();
  const parsed = patchChartSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });

  const db = getDb();
  db.prepare(
    `UPDATE size_charts SET measurement_method = ?, convention_confirmed = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
  ).run(
    parsed.data.measurementMethod,
    parsed.data.conventionConfirmed ? 1 : 0,
    parsed.data.chartId
  );

  logAdminAction(guard.admin.id, "size_chart.update_convention", "size_chart", parsed.data.chartId, parsed.data);
  return NextResponse.json({ ok: true });
}
