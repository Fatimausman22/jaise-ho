import type { Metadata } from "next";
import { getCurrentUser, getGuestToken } from "@/lib/auth/session";
import { getCartSummary } from "@/lib/cart/cart-service";
import { CartClient } from "@/components/cart/CartClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const user = await getCurrentUser();
  const guestToken = await getGuestToken();
  const cart = getCartSummary(user?.id ?? null, guestToken);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Your Shopping Bag
      </h1>
      <CartClient initialCart={cart} />
    </div>
  );
}
