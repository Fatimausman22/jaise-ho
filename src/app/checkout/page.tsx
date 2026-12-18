import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser, getGuestToken } from "@/lib/auth/session";
import { getCartSummary } from "@/lib/cart/cart-service";
import { getSiteSettings } from "@/lib/db/queries";
import { getDb, normalizeRow } from "@/lib/db/client";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — Cash on Delivery",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const guestToken = await getGuestToken();
  const cart = getCartSummary(user?.id ?? null, guestToken);
  const settings = getSiteSettings();

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Add pieces to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  let defaultAddress: {
    full_name: string;
    phone: string;
    address_line: string;
    area: string | null;
    city: string;
    postal_code: string | null;
  } | null = null;

  if (user) {
    const db = getDb();
    defaultAddress = normalizeRow(
      db
        .prepare(
          `SELECT full_name, phone, address_line, area, city, postal_code
           FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC LIMIT 1`
        )
        .get(user.id)
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Checkout
      </h1>
      <CheckoutClient
        cart={cart}
        supportedCities={settings.shipping.supportedCities}
        paymentsConfig={settings.payments}
        tbypConfig={settings.tryBeforePay}
        defaultValues={{
          name: defaultAddress?.full_name || user?.full_name || "",
          phone: defaultAddress?.phone || user?.phone || "",
          email: user?.email || "",
          address: defaultAddress?.address_line || "",
          area: defaultAddress?.area || "",
          city: defaultAddress?.city || settings.shipping.supportedCities[0] || "Lahore",
          postalCode: defaultAddress?.postal_code || "",
        }}
      />
    </div>
  );
}
