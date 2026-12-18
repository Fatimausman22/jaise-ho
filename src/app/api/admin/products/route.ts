import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db/client";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";
import { getProducts } from "@/lib/db/queries";
import { pkrToPaisa, slugify } from "@/lib/utils";

const createProductSchema = z.object({
  name: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(3000),
  gender: z.enum(["women", "men", "unisex"]),
  categoryId: z.string().min(1),
  productType: z.string().trim().min(2).max(80),
  pricePKR: z.number().positive(),
  compareAtPKR: z.number().positive().nullable().optional(),
  fabric: z.string().trim().min(2).max(200),
  careInstructions: z.string().trim().min(2).max(400),
  fitNotes: z.string().trim().min(2).max(400),
  modelNotes: z.string().trim().max(300).optional().or(z.literal("")),
  sizeChartId: z.string().nullable().optional(),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(true),
  isBestseller: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  collaborationCredit: z.string().trim().max(200).optional().or(z.literal("")),
  tryBeforePayEligible: z.boolean().default(true),
  imageUrl: z.string().trim().min(1),
  imageAlt: z.string().trim().min(2).max(200),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().min(2).max(60),
        sizeLabel: z.string().trim().min(1).max(30),
        colorName: z.string().trim().min(1).max(60),
        colorHex: z.string().trim().min(4).max(16).default("#512D45"),
        stockQty: z.number().int().min(0),
      })
    )
    .min(1, "At least one variant is required."),
});

const patchProductSchema = z.object({
  id: z.string().min(1),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  pricePKR: z.number().positive().optional(),
});

export async function GET() {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;
  return NextResponse.json({ products: getProducts({ includeUnpublished: true }) });
}

export async function POST(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const pricePaisa = pkrToPaisa(d.pricePKR);
    const compareAtPaisa =
      d.compareAtPKR && d.compareAtPKR >= d.pricePKR ? pkrToPaisa(d.compareAtPKR) : null;
    const slug = `${slugify(d.name)}-${crypto.randomBytes(2).toString("hex")}`;
    const productId = crypto.randomUUID();

    withTransaction((db) => {
      db.prepare(
        `INSERT INTO products
         (id, slug, name, description, gender, category_id, product_type, price_paisa, compare_at_paisa,
          currency, fabric, care_instructions, fit_notes, model_notes, size_chart_id,
          is_published, is_featured, is_new_arrival, is_bestseller, is_demo, collaboration_credit, try_before_pay_eligible)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PKR', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        productId,
        slug,
        d.name,
        d.description,
        d.gender,
        d.categoryId,
        d.productType,
        pricePaisa,
        compareAtPaisa,
        d.fabric,
        d.careInstructions,
        d.fitNotes,
        d.modelNotes || null,
        d.sizeChartId || null,
        d.isPublished ? 1 : 0,
        d.isFeatured ? 1 : 0,
        d.isNewArrival ? 1 : 0,
        d.isBestseller ? 1 : 0,
        d.isDemo ? 1 : 0,
        d.collaborationCredit || null,
        d.tryBeforePayEligible ? 1 : 0
      );

      db.prepare(
        `INSERT INTO product_images (id, product_id, url, alt_text, sort_order, is_primary)
         VALUES (?, ?, ?, ?, 0, 1)`
      ).run(crypto.randomUUID(), productId, d.imageUrl, d.imageAlt);

      const insVar = db.prepare(
        `INSERT INTO product_variants (id, product_id, sku, size_label, color_name, color_hex, stock_qty, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      );
      for (const v of d.variants) {
        insVar.run(crypto.randomUUID(), productId, v.sku, v.sizeLabel, v.colorName, v.colorHex, v.stockQty);
      }
    });

    logAdminAction(guard.admin.id, "product.create", "product", productId, { name: d.name, slug });
    return NextResponse.json({ ok: true, id: productId, slug }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error && err.message.includes("UNIQUE")
      ? "A variant SKU already exists. Please use unique SKUs."
      : "Could not create product.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = patchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    const d = parsed.data;
    withTransaction((db) => {
      if (typeof d.isPublished === "boolean") {
        db.prepare(`UPDATE products SET is_published = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`).run(
          d.isPublished ? 1 : 0,
          d.id
        );
      }
      if (typeof d.isFeatured === "boolean") {
        db.prepare(`UPDATE products SET is_featured = ? WHERE id = ?`).run(d.isFeatured ? 1 : 0, d.id);
      }
      if (typeof d.isNewArrival === "boolean") {
        db.prepare(`UPDATE products SET is_new_arrival = ? WHERE id = ?`).run(d.isNewArrival ? 1 : 0, d.id);
      }
      if (typeof d.isBestseller === "boolean") {
        db.prepare(`UPDATE products SET is_bestseller = ? WHERE id = ?`).run(d.isBestseller ? 1 : 0, d.id);
      }
      if (typeof d.pricePKR === "number") {
        db.prepare(`UPDATE products SET price_paisa = ? WHERE id = ?`).run(pkrToPaisa(d.pricePKR), d.id);
      }
    });

    logAdminAction(guard.admin.id, "product.update", "product", d.id, d as Record<string, unknown>);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}
