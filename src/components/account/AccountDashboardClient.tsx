"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDatePK, formatPKR } from "@/lib/utils";

interface AccountProps {
  user: {
    id: string;
    email: string;
    full_name: string;
    phone: string | null;
    role: string;
  };
  orders: {
    id: string;
    order_number: string;
    order_status: string;
    payment_method: string;
    total_paisa: number;
    created_at: string;
    tbyp_status: string | null;
  }[];
  initialAddresses: {
    id: string;
    label: string;
    full_name: string;
    phone: string;
    address_line: string;
    area: string | null;
    city: string;
    is_default: number;
  }[];
  initialWishlist: {
    product_id: string;
    slug: string;
    name: string;
    price_paisa: number;
    image_url: string | null;
  }[];
}

export function AccountDashboardClient({
  user,
  orders,
  initialAddresses,
  initialWishlist,
}: AccountProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist" | "profile">("orders");
  const [addresses, setAddresses] = useState(initialAddresses);
  const [wishlist, setWishlist] = useState(initialWishlist);
  const [profile, setProfile] = useState({ fullName: user.full_name, phone: user.phone || "" });
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: user.full_name,
    phone: user.phone || "",
    addressLine: "",
    area: "",
    city: "Lahore",
    isDefault: true,
  });
  const [notice, setNotice] = useState<string | null>(null);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (res.ok) setNotice("Profile updated.");
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (res.ok) {
      setAddresses(data.addresses);
      setAddrForm({ ...addrForm, addressLine: "", area: "" });
      setNotice("Address saved.");
    } else {
      setNotice(data.error || "Could not save address.");
    }
  }

  async function deleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  async function removeWishlist(productId: string) {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) setWishlist((prev) => prev.filter((w) => w.product_id !== productId));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
            Customer Account
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--color-plum)]">
            Welcome, {user.full_name}
          </h1>
          <p className="text-xs text-[var(--color-muted)]">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="rounded-full bg-[var(--color-plum)] px-4 py-2 text-xs font-semibold text-white"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-charcoal)] hover:bg-[var(--color-ivory)]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["orders", `Orders (${orders.length})`],
            ["addresses", `Addresses (${addresses.length})`],
            ["wishlist", `Wishlist (${wishlist.length})`],
            ["profile", "Profile"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTab(key);
              setNotice(null);
            }}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === key
                ? "bg-[var(--color-plum)] text-white"
                : "border border-[var(--color-border)] bg-white text-[var(--color-charcoal)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <div role="status" className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {notice}
        </div>
      )}

      {tab === "orders" && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Order History
          </h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--color-muted)]">
              You haven&apos;t placed any orders yet.{" "}
              <Link href="/shop" className="font-semibold text-[var(--color-plum)] underline">
                Browse the collection
              </Link>
              .
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--color-border)]">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <Link
                      href={`/order-confirmation/${o.order_number}`}
                      className="font-mono text-sm font-bold text-[var(--color-plum)] hover:underline"
                    >
                      {o.order_number}
                    </Link>
                    <p className="text-xs text-[var(--color-muted)]">
                      {formatDatePK(o.created_at)} · {o.payment_method}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {o.tbyp_status && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-amber-900">
                        TBYP: {o.tbyp_status}
                      </span>
                    )}
                    <span className="rounded-full bg-[var(--color-ivory)] px-3 py-1 text-xs font-semibold uppercase text-[var(--color-plum)]">
                      {o.order_status}
                    </span>
                    <span className="text-sm font-bold">{formatPKR(o.total_paisa)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "addresses" && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
              Saved Addresses
            </h2>
            {addresses.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--color-muted)]">No saved addresses yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between rounded-xl border border-[var(--color-border)] p-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[var(--color-plum)]">
                        {a.label} {Boolean(a.is_default) && "(Default)"}
                      </p>
                      <p className="text-xs text-[var(--color-charcoal)]">{a.full_name} · {a.phone}</p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {a.address_line}{a.area ? `, ${a.area}` : ""}, {a.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(a.id)}
                      className="text-xs font-semibold text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={addAddress}
            className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
              Add New Address
            </h2>
            <input
              type="text"
              required
              placeholder="Label (Home, Office)"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Recipient Full Name"
              value={addrForm.fullName}
              onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="tel"
              required
              placeholder="Phone (03XX-XXXXXXX)"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Street Address"
              value={addrForm.addressLine}
              onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Area"
                value={addrForm.area}
                onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
                className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[var(--color-plum)] px-6 py-2.5 text-xs font-semibold text-white"
            >
              Save Address
            </button>
          </form>
        </section>
      )}

      {tab === "wishlist" && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Saved Items
          </h2>
          {wishlist.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--color-muted)]">No saved items yet.</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishlist.map((w) => (
                <div
                  key={w.product_id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-3"
                >
                  {w.image_url && (
                    <img
                      src={w.image_url}
                      alt={w.name}
                      className="h-16 w-14 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <Link
                      href={`/product/${w.slug}`}
                      className="text-sm font-semibold text-[var(--color-plum)] hover:underline"
                    >
                      {w.name}
                    </Link>
                    <p className="text-xs font-bold">{formatPKR(w.price_paisa)}</p>
                    <button
                      type="button"
                      onClick={() => removeWishlist(w.product_id)}
                      className="mt-1 text-xs text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "profile" && (
        <form
          onSubmit={saveProfile}
          className="max-w-lg space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm"
        >
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Profile Details
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">
              Phone
            </label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[var(--color-plum)] px-6 py-2.5 text-xs font-semibold text-white"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
}
