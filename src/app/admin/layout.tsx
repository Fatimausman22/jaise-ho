import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders & TBYP" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/collaborations", label: "Collaborations" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/content", label: "FAQs & Size Charts" },
  { href: "/admin/settings", label: "Settings & Policies" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-red-200 bg-white p-8">
          <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
            403 — Access Restricted
          </h1>
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            This area is restricted to authorized Jaise Ho administrators.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-[var(--color-plum)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-4 lg:self-start">
          <p className="px-3 text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
            Admin Panel
          </p>
          <p className="px-3 pt-0.5 text-xs text-[var(--color-muted)]">{user.email}</p>
          <nav aria-label="Admin navigation" className="mt-4 flex flex-col gap-1">
            {ADMIN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-ivory)] hover:text-[var(--color-plum)]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
