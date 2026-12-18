import { getDb, normalizeRow, normalizeRows } from "./client";
import { DEFAULT_SITE_SETTINGS, seedDatabase, type SiteSettingsMap } from "./seed-data";

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  collection_type: string;
  image_url: string | null;
  sort_order: number;
  is_active: number;
}

export interface ProductVariantRecord {
  id: string;
  product_id: string;
  sku: string;
  size_label: string;
  color_name: string;
  color_hex: string;
  stock_qty: number;
  price_override_paisa: number | null;
  is_active: number;
}

export interface ProductImageRecord {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
  is_primary: number;
}

export interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  gender: "women" | "men" | "unisex";
  category_id: string;
  category_slug?: string;
  category_name?: string;
  product_type: string;
  price_paisa: number;
  compare_at_paisa: number | null;
  currency: string;
  fabric: string;
  care_instructions: string;
  fit_notes: string;
  model_notes: string | null;
  size_chart_id: string | null;
  is_published: number;
  is_featured: number;
  is_new_arrival: number;
  is_bestseller: number;
  is_demo: number;
  collaboration_credit: string | null;
  try_before_pay_eligible: number;
  created_at: string;
  updated_at: string;
}

export interface ProductWithRelations extends ProductRecord {
  images: ProductImageRecord[];
  variants: ProductVariantRecord[];
  total_stock: number;
  available_sizes: string[];
  colors: { name: string; hex: string }[];
}

export interface SizeChartRowRecord {
  id: string;
  size_chart_id: string;
  size_label: string;
  chest_in: number;
  waist_in: number | null;
  hip_in: number | null;
  shoulder_in: number | null;
  sleeve_in: number | null;
  length_in: number | null;
  notes: string | null;
  sort_order: number;
}

export interface SizeChartRecord {
  id: string;
  slug: string;
  name: string;
  garment_type: string;
  gender: string;
  measurement_unit: string;
  measurement_method: "finished_garment" | "body";
  fit_guidance: string;
  how_to_measure: string;
  convention_confirmed: number;
  rows: SizeChartRowRecord[];
}

export interface FaqRecord {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string;
  sort_order: number;
  is_published: number;
}

export interface ReviewRecord {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  title: string | null;
  body: string;
  is_verified_purchase: number;
  is_approved: number;
  is_sample: number;
  created_at: string;
}

let seededOnce = false;
export function ensureSeeded(): void {
  if (seededOnce) return;
  seedDatabase();
  seededOnce = true;
}

export function getSiteSettings(): SiteSettingsMap {
  ensureSeeded();
  const db = getDb();
  const rows = normalizeRows<{ key: string; value_json: string }>(
    db.prepare(`SELECT key, value_json FROM site_settings`).all()
  );
  const merged = structuredClone(DEFAULT_SITE_SETTINGS);
  for (const r of rows) {
    try {
      const parsed = JSON.parse(r.value_json);
      if (r.key in merged) {
        (merged as unknown as Record<string, unknown>)[r.key] = {
          ...(merged as unknown as Record<string, Record<string, unknown>>)[r.key],
          ...parsed,
        };
      }
    } catch {
      // keep default
    }
  }
  return merged;
}

export function getCategories(activeOnly = true): CategoryRecord[] {
  ensureSeeded();
  const db = getDb();
  const sql = activeOnly
    ? `SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC`
    : `SELECT * FROM categories ORDER BY sort_order ASC, name ASC`;
  return normalizeRows<CategoryRecord>(db.prepare(sql).all());
}

function hydrateProducts(products: ProductRecord[]): ProductWithRelations[] {
  if (products.length === 0) return [];
  const db = getDb();
  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => "?").join(",");

  const allImages = normalizeRows<ProductImageRecord>(
    db
      .prepare(
        `SELECT * FROM product_images WHERE product_id IN (${placeholders}) ORDER BY is_primary DESC, sort_order ASC`
      )
      .all(...ids)
  );
  const allVariants = normalizeRows<ProductVariantRecord>(
    db
      .prepare(
        `SELECT * FROM product_variants WHERE product_id IN (${placeholders}) AND is_active = 1 ORDER BY size_label ASC, color_name ASC`
      )
      .all(...ids)
  );

  return products.map((p) => {
    const images = allImages.filter((i) => i.product_id === p.id);
    const variants = allVariants.filter((v) => v.product_id === p.id);
    const total_stock = variants.reduce((sum, v) => sum + v.stock_qty, 0);
    const available_sizes = Array.from(
      new Set(variants.filter((v) => v.stock_qty > 0).map((v) => v.size_label))
    );
    const colorMap = new Map<string, string>();
    for (const v of variants) {
      if (!colorMap.has(v.color_name)) colorMap.set(v.color_name, v.color_hex);
    }
    const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex }));

    return {
      ...p,
      images,
      variants,
      total_stock,
      available_sizes,
      colors,
    };
  });
}

export interface ProductFilterParams {
  gender?: string;
  category?: string;
  productType?: string;
  size?: string;
  color?: string;
  fabric?: string;
  minPrice?: number; // PKR
  maxPrice?: number; // PKR
  inStockOnly?: boolean;
  q?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "featured";
  includeUnpublished?: boolean;
  limit?: number;
}

export function getProducts(filters: ProductFilterParams = {}): ProductWithRelations[] {
  ensureSeeded();
  const db = getDb();

  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!filters.includeUnpublished) {
    where.push(`p.is_published = 1`);
  }
  if (filters.gender && ["women", "men", "unisex"].includes(filters.gender)) {
    where.push(`(p.gender = ? OR p.gender = 'unisex')`);
    params.push(filters.gender);
  }
  if (filters.category) {
    if (filters.category === "festive-wear") {
      where.push(`c.collection_type = 'festive'`);
    } else {
      where.push(`c.slug = ?`);
      params.push(filters.category);
    }
  }
  if (filters.productType) {
    where.push(`LOWER(p.product_type) = LOWER(?)`);
    params.push(filters.productType);
  }
  if (filters.fabric) {
    where.push(`LOWER(p.fabric) LIKE LOWER(?)`);
    params.push(`%${filters.fabric}%`);
  }
  if (typeof filters.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    where.push(`p.price_paisa >= ?`);
    params.push(Math.round(filters.minPrice * 100));
  }
  if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    where.push(`p.price_paisa <= ?`);
    params.push(Math.round(filters.maxPrice * 100));
  }
  if (filters.q && filters.q.trim().length > 0) {
    const term = `%${filters.q.trim()}%`;
    where.push(
      `(LOWER(p.name) LIKE LOWER(?) OR LOWER(p.description) LIKE LOWER(?) OR LOWER(p.product_type) LIKE LOWER(?) OR LOWER(p.fabric) LIKE LOWER(?))`
    );
    params.push(term, term, term, term);
  }
  if (filters.size) {
    where.push(
      `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = 1 AND pv.size_label = ? AND pv.stock_qty > 0)`
    );
    params.push(filters.size);
  }
  if (filters.color) {
    where.push(
      `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = 1 AND LOWER(pv.color_name) LIKE LOWER(?))`
    );
    params.push(`%${filters.color}%`);
  }
  if (filters.inStockOnly) {
    where.push(
      `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = 1 AND pv.stock_qty > 0)`
    );
  }

  let orderBy = `p.is_featured DESC, p.created_at DESC`;
  if (filters.sort === "newest") orderBy = `p.is_new_arrival DESC, p.created_at DESC`;
  if (filters.sort === "price_asc") orderBy = `p.price_paisa ASC`;
  if (filters.sort === "price_desc") orderBy = `p.price_paisa DESC`;

  const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const limitClause = filters.limit ? `LIMIT ${Math.max(1, Math.min(100, filters.limit))}` : "";

  const rows = normalizeRows<ProductRecord>(
    db
      .prepare(
        `SELECT p.*, c.slug as category_slug, c.name as category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ORDER BY ${orderBy}
         ${limitClause}`
      )
      .all(...params)
  );

  return hydrateProducts(rows);
}

export function getProductBySlug(slug: string, includeUnpublished = false): ProductWithRelations | null {
  ensureSeeded();
  const db = getDb();
  const row = normalizeRow<ProductRecord>(
    db
      .prepare(
        `SELECT p.*, c.slug as category_slug, c.name as category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE p.slug = ? ${includeUnpublished ? "" : "AND p.is_published = 1"}`
      )
      .get(slug)
  );
  if (!row) return null;
  return hydrateProducts([row])[0] || null;
}

export function getBestsellerProducts(limit = 4): ProductWithRelations[] {
  ensureSeeded();
  const db = getDb();
  // First check real order counts from non-cancelled orders
  const realRows = normalizeRows<ProductRecord>(
    db
      .prepare(
        `SELECT p.*, c.slug as category_slug, c.name as category_name, SUM(oi.quantity) as sold_qty
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id AND o.order_status NOT IN ('cancelled', 'returned')
         JOIN products p ON p.id = oi.product_id AND p.is_published = 1
         JOIN categories c ON c.id = p.category_id
         GROUP BY p.id
         ORDER BY sold_qty DESC
         LIMIT ?`
      )
      .all(limit)
  );

  if (realRows.length >= limit) {
    return hydrateProducts(realRows);
  }

  // Fallback to admin-selected featured/bestseller products if not enough order data
  const fallback = normalizeRows<ProductRecord>(
    db
      .prepare(
        `SELECT p.*, c.slug as category_slug, c.name as category_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE p.is_published = 1 AND (p.is_bestseller = 1 OR p.is_featured = 1)
         ORDER BY p.is_bestseller DESC, p.is_featured DESC, p.created_at DESC
         LIMIT ?`
      )
      .all(limit)
  );
  return hydrateProducts(fallback);
}

export function getSizeCharts(): SizeChartRecord[] {
  ensureSeeded();
  const db = getDb();
  const charts = normalizeRows<Omit<SizeChartRecord, "rows">>(
    db.prepare(`SELECT * FROM size_charts ORDER BY gender DESC, name ASC`).all()
  );
  const rows = normalizeRows<SizeChartRowRecord>(
    db.prepare(`SELECT * FROM size_chart_rows ORDER BY sort_order ASC, chest_in ASC`).all()
  );
  return charts.map((c) => ({
    ...c,
    rows: rows.filter((r) => r.size_chart_id === c.id),
  }));
}

export function getSizeChartById(id: string | null): SizeChartRecord | null {
  if (!id) return null;
  const all = getSizeCharts();
  return all.find((c) => c.id === id) || null;
}

export function getProductReviews(productId: string): ReviewRecord[] {
  ensureSeeded();
  const db = getDb();
  return normalizeRows<ReviewRecord>(
    db
      .prepare(
        `SELECT id, product_id, author_name, rating, title, body, is_verified_purchase, is_approved, is_sample, created_at
         FROM reviews
         WHERE product_id = ? AND is_approved = 1
         ORDER BY is_verified_purchase DESC, created_at DESC`
      )
      .all(productId)
  );
}

export function getApprovedReviewsForHome(limit = 3): (ReviewRecord & { product_name: string })[] {
  ensureSeeded();
  const db = getDb();
  return normalizeRows<ReviewRecord & { product_name: string }>(
    db
      .prepare(
        `SELECT r.id, r.product_id, r.author_name, r.rating, r.title, r.body,
                r.is_verified_purchase, r.is_approved, r.is_sample, r.created_at,
                p.name as product_name
         FROM reviews r
         JOIN products p ON p.id = r.product_id
         WHERE r.is_approved = 1
         ORDER BY r.is_verified_purchase DESC, r.created_at DESC
         LIMIT ?`
      )
      .all(limit)
  );
}

export function getFaqs(publishedOnly = true): FaqRecord[] {
  ensureSeeded();
  const db = getDb();
  const sql = publishedOnly
    ? `SELECT * FROM faqs WHERE is_published = 1 ORDER BY category ASC, sort_order ASC`
    : `SELECT * FROM faqs ORDER BY category ASC, sort_order ASC`;
  return normalizeRows<FaqRecord>(db.prepare(sql).all());
}

export function getAvailableFilterOptions() {
  ensureSeeded();
  const db = getDb();
  const sizes = normalizeRows<{ size_label: string }>(
    db.prepare(`SELECT DISTINCT size_label FROM product_variants WHERE is_active = 1 ORDER BY size_label ASC`).all()
  ).map((r) => r.size_label);

  const colors = normalizeRows<{ color_name: string; color_hex: string }>(
    db
      .prepare(
        `SELECT color_name, MIN(color_hex) as color_hex
         FROM product_variants
         WHERE is_active = 1
         GROUP BY color_name
         ORDER BY color_name ASC`
      )
      .all()
  );

  const types = normalizeRows<{ product_type: string }>(
    db.prepare(`SELECT DISTINCT product_type FROM products WHERE is_published = 1 ORDER BY product_type ASC`).all()
  ).map((r) => r.product_type);

  return { sizes, colors, types };
}
