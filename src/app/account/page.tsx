import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb, normalizeRows } from "@/lib/db/client";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const db = getDb();
  const orders = normalizeRows<{
    id: string;
    order_number: string;
    order_status: string;
    payment_method: string;
    total_paisa: number;
    created_at: string;
    tbyp_status: string | null;
  }>(
    db
      .prepare(
        `SELECT o.id, o.order_number, o.order_status, o.payment_method, o.total_paisa, o.created_at,
                t.status as tbyp_status
         FROM orders o
         LEFT JOIN try_before_pay_requests t ON t.order_id = o.id
         WHERE o.user_id = ?
         ORDER BY o.created_at DESC`
      )
      .all(user.id)
  );

  const addresses = normalizeRows<{
    id: string;
    label: string;
    full_name: string;
    phone: string;
    address_line: string;
    area: string | null;
    city: string;
    is_default: number;
  }>(
    db
      .prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC`)
      .all(user.id)
  );

  const wishlist = normalizeRows<{
    product_id: string;
    slug: string;
    name: string;
    price_paisa: number;
    image_url: string | null;
  }>(
    db
      .prepare(
        `SELECT wi.product_id, p.slug, p.name, p.price_paisa,
                (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) as image_url
         FROM wishlists w
         JOIN wishlist_items wi ON wi.wishlist_id = w.id
         JOIN products p ON p.id = wi.product_id AND p.is_published = 1
         WHERE w.user_id = ?
         ORDER BY wi.created_at DESC`
      )
      .all(user.id)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <AccountDashboardClient
        user={user}
        orders={orders}
        initialAddresses={addresses}
        initialWishlist={wishlist}
      />
    </div>
  );
}
