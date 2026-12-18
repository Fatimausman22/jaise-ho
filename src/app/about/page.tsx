import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Our Story — About Jaise Ho",
  description:
    "Learn why Jaise Ho exists: modern, affordable, trend-led inclusive Western and Festive fashion crafted for Pakistan.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        About Jaise Ho
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[var(--color-plum)] sm:text-5xl">
        Style, in every size.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-[var(--color-charcoal)]/90">
        <strong>Jaise Ho</strong> (&ldquo;just as you are&rdquo;) was born from a simple frustration felt across Pakistan: when you shop for extended sizes, you are too often handed shapeless basics, outdated prints, or inflated price tags.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Trend-Led, Not Basic
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
            Whether it&apos;s a breathable terracotta linen co-ord for work or an embroidered deep plum festive kurta for Eid and weddings, we cut contemporary silhouettes specifically engineered for extended proportions.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Honest PKR Pricing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
            Extended sizes should never come with a luxury surcharge. Every garment is priced transparently in Pakistani Rupees with Cash on Delivery nationwide.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Respectful, Neutral Fit Language
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
            We never use body-shaming tropes or ask for your weight. Our measurement charts start at 23 inches chest onwards in inches and centimetres so you choose the drape you love.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
            Created With Our Community
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
            Through our Collaboration Programme, independent Pakistani designers, artists, and brands can pitch pieces with clear attribution and written licensing terms.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/shop"
          className="rounded-full bg-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-plum-dark)]"
        >
          Explore the Collection
        </Link>
        <Link
          href="/collaborate"
          className="rounded-full border border-[var(--color-plum)] px-6 py-3 text-sm font-semibold text-[var(--color-plum)] hover:bg-white"
        >
          Collaborate With Jaise Ho
        </Link>
      </div>
    </div>
  );
}
