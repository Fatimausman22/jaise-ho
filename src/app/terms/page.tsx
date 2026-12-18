import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Jaise Ho storefront, COD order, and collaboration terms.",
};

export default function TermsPage() {
  const settings = getSiteSettings();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Legal &amp; Terms (Draft — Editable in Admin)
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Terms of Service
      </h1>
      <div className="mt-8 space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm leading-relaxed text-[var(--color-muted)] sm:p-8">
        <p className="whitespace-pre-line">{settings.policies.terms}</p>
        <h2 className="pt-4 font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Collaboration Submissions
        </h2>
        <p className="whitespace-pre-line">{settings.policies.collaborationTerms}</p>
      </div>
    </div>
  );
}
