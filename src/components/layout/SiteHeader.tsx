"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ShieldCheck,
} from "lucide-react";
import { copy } from "@/lib/i18n/en";
import { JaiseHoLogo } from "@/components/brand/JaiseHoLogo";

interface HeaderProps {
  announcement: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkHref: string;
  };
  user: {
    id: string;
    full_name: string;
    role: "customer" | "admin";
  } | null;
}

const NAV_LINKS = [
  { href: "/shop", label: copy.nav.shop },
  { href: "/category/western-wear", label: "Western" },
  { href: "/category/women-festive-wear", label: "Women's Festive" },
  { href: "/category/men-festive-wear", label: "Men's Festive" },
  { href: "/size-guide", label: copy.nav.sizeGuide },
  { href: "/collaborate", label: copy.nav.collaborate },
];

export function SiteHeader({ announcement, user }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadCartCount() {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && typeof data.itemCount === "number") {
          setCartCount(data.itemCount);
        }
      } catch {
        // ignore network errors
      }
    }
    loadCartCount();

    const onCartUpdated = () => loadCartCount();
    window.addEventListener("jaiseho:cart-updated", onCartUpdated);
    return () => {
      active = false;
      window.removeEventListener("jaiseho:cart-updated", onCartUpdated);
    };
  }, [pathname]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  }

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-md">
      {announcement.enabled && (
        <div className="bg-[var(--color-plum)] px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
          <span>{announcement.text}</span>
          {announcement.linkText && announcement.linkHref && (
            <Link
              href={announcement.linkHref}
              className="ml-2 underline decoration-white/70 underline-offset-4 hover:text-[var(--color-ivory)]"
            >
              {announcement.linkText}
            </Link>
          )}
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-charcoal)] hover:bg-black/5 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="group flex items-center">
            <JaiseHoLogo variant="dark" size="md" showTagline />
          </Link>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[var(--color-plum)] underline decoration-[var(--color-terracotta)] decoration-2 underline-offset-8"
                    : "text-[var(--color-charcoal)]/85 hover:text-[var(--color-plum)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Toggle product search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-charcoal)] hover:bg-black/5"
          >
            <Search className="h-5 w-5" />
          </button>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
              className="hidden h-10 items-center gap-1.5 rounded-full bg-[var(--color-plum)]/10 px-3 text-xs font-semibold text-[var(--color-plum)] hover:bg-[var(--color-plum)]/20 sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? "My Account" : "Sign in"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-charcoal)] hover:bg-black/5"
          >
            <User className="h-5 w-5" />
          </Link>

          <Link
            href={user ? "/account?tab=wishlist" : "/login"}
            aria-label="Wishlist"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-[var(--color-charcoal)] hover:bg-black/5 sm:inline-flex"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-charcoal)] hover:bg-black/5"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-terracotta)] px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[var(--color-border)] bg-white"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3"
            >
              <Search className="h-4 w-4 text-[var(--color-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kurtas, linen co-ords, overshirts, festive wear..."
                aria-label="Search products"
                autoFocus
                className="w-full bg-transparent py-1 text-sm text-[var(--color-charcoal)] placeholder:text-[var(--color-muted-light)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--color-plum)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-plum-dark)]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-charcoal)]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer rendered outside <header> so backdrop-blur doesn't trap fixed positioning */}
    </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[var(--color-ivory)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                <JaiseHoLogo variant="dark" size="sm" showTagline={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-full p-2 hover:bg-black/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[var(--color-charcoal)] hover:bg-white"
                  >
                    {link.label}
                  </Link>
                ))}
                <hr className="my-2 border-[var(--color-border)]" />
                <Link
                  href="/shop/women"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm text-[var(--color-charcoal)] hover:bg-white"
                >
                  Shop Women
                </Link>
                <Link
                  href="/shop/men"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm text-[var(--color-charcoal)] hover:bg-white"
                >
                  Shop Men
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm text-[var(--color-muted)] hover:bg-white"
                >
                  Track Order
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm text-[var(--color-muted)] hover:bg-white"
                >
                  About Jaise Ho
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm text-[var(--color-muted)] hover:bg-white"
                >
                  Contact &amp; Support
                </Link>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[var(--color-plum)] px-3.5 py-2.5 text-sm font-semibold text-white"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
