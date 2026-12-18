import type { Metadata } from "next";
import Link from "next/link";
import { getFaqs } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about Jaise Ho sizing (23\"+ chest), Cash on Delivery, Try Before You Pay eligibility, returns, and collaborations.",
};

export default function FaqPage() {
  const faqs = getFaqs(true);
  const grouped = faqs.reduce<Record<string, typeof faqs>>((acc, faq) => {
    if (!acc[faq.category]) acc[faq.category] = [];
    acc[faq.category].push(faq);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Help Centre
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Frequently Asked Questions
      </h1>
      <p className="mt-3 text-sm text-[var(--color-muted)]">
        Managed directly from our live knowledge base. Still have a question?{" "}
        <Link href="/contact" className="font-semibold text-[var(--color-plum)] underline">
          Contact our team
        </Link>
        .
      </p>

      <div className="mt-10 space-y-10">
        {Object.entries(grouped).map(([category, items]) => (
          <section key={category}>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
              {category}
            </h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <details
                  key={item.id}
                  className="group rounded-2xl border border-[var(--color-border)] bg-white p-5"
                >
                  <summary className="cursor-pointer list-none font-semibold text-[var(--color-charcoal)] marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      <span>{item.question}</span>
                      <span className="text-lg text-[var(--color-plum)] transition group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
