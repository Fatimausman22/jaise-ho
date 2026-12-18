"use client";

import Link from "next/link";
import { useState } from "react";
import { JaiseHoLogo } from "@/components/brand/JaiseHoLogo";

interface FooterProps {
  contact: {
    email: string;
    phone: string;
    city: string;
    supportHours: string;
  };
}

export function SiteFooter({ contact }: FooterProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ type: "idle" | "ok" | "err"; msg?: string }>({ type: "idle" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "idle" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "Could not subscribe." });
      } else {
        setStatus({ type: "ok", msg: data.message || "Thank you for joining Jaise Ho!" });
        setEmail("");
        setConsent(false);
      }
    } catch {
      setStatus({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[var(--color-plum)] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="inline-block">
            <JaiseHoLogo variant="light" size="md" showTagline />
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Trend-led, size-inclusive Western, Winter Knitwear, and Pakistani Festive wear designed for real bodies in Pakistan, with honest PKR pricing.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-sage)]">
            Shop
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li><Link href="/shop" className="hover:text-white hover:underline">All Products</Link></li>
            <li><Link href="/shop/women" className="hover:text-white hover:underline">Women&apos;s Collection</Link></li>
            <li><Link href="/shop/men" className="hover:text-white hover:underline">Men&apos;s Collection</Link></li>
            <li><Link href="/category/western-wear" className="hover:text-white hover:underline">Western Wear</Link></li>
            <li><Link href="/category/women-festive-wear" className="hover:text-white hover:underline">Women&apos;s Winter Festive</Link></li>
            <li><Link href="/category/men-festive-wear" className="hover:text-white hover:underline">Men&apos;s Winter Festive</Link></li>
            <li><Link href="/size-guide" className="hover:text-white hover:underline">Size Guide</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-sage)]">
            Care &amp; Policies
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li><Link href="/track-order" className="hover:text-white hover:underline">Track Your Order</Link></li>
            <li><Link href="/shipping-returns" className="hover:text-white hover:underline">Shipping, Returns &amp; Try Before You Pay</Link></li>
            <li><Link href="/faq" className="hover:text-white hover:underline">Frequently Asked Questions</Link></li>
            <li><Link href="/collaborate" className="hover:text-white hover:underline">Collaborate With Us</Link></li>
            <li><Link href="/about" className="hover:text-white hover:underline">Our Story</Link></li>
            <li><Link href="/contact" className="hover:text-white hover:underline">Contact Us</Link></li>
            <li><Link href="/privacy" className="hover:text-white hover:underline">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white hover:underline">Terms of Service</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-sage)]">
            Stay in the Loop
          </h2>
          <p className="mt-3 text-sm text-white/80">
            Get notified when new extended-size drops launch. Stored securely with your consent.
          </p>
          <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email address for newsletter"
              className="w-full rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-white focus:outline-none"
            />
            <label className="flex items-start gap-2 text-xs text-white/80">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-white/40 accent-[var(--color-terracotta)]"
              />
              <span>I consent to receive Jaise Ho launch updates and can unsubscribe anytime.</span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[var(--color-terracotta)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-terracotta-dark)] disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Join the List"}
            </button>
            {status.msg && (
              <p
                role="status"
                className={`text-xs ${status.type === "ok" ? "text-[var(--color-sage)]" : "text-amber-200"}`}
              >
                {status.msg}
              </p>
            )}
          </form>

          <div className="mt-6 border-t border-white/15 pt-4 text-xs text-white/75">
            <p>{contact.email}</p>
            <p>{contact.phone}</p>
            <p>{contact.supportHours}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 px-4 py-5 text-center text-xs text-white/70">
        © {new Date().getFullYear()} Jaise Ho · {contact.city} · Prices in Pakistani Rupees (PKR) · Cash on Delivery
      </div>
    </footer>
  );
}
