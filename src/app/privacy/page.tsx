import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Jaise Ho handles customer data, privacy, and deletion requests.",
};

export default function PrivacyPage() {
  const settings = getSiteSettings();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Legal &amp; Privacy (Draft — Editable in Admin)
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Privacy Policy
      </h1>
      <div className="mt-8 space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm leading-relaxed text-[var(--color-muted)] sm:p-8">
        <p className="whitespace-pre-line">{settings.policies.privacy}</p>
        <h2 className="pt-4 font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Data Minimization &amp; Respect
        </h2>
        <p>
          We collect only the details necessary to fulfil your order, manage your account, answer support inquiries, or review collaboration submissions. We never ask for or store customer weight or sensitive health metrics.
        </p>
        <h2 className="pt-4 font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Account &amp; Data Deletion
        </h2>
        <p>
          You may request deletion of your account and personal profile data at any time by contacting{" "}
          <strong>{settings.contact.email}</strong>. Order records required for statutory accounting may be anonymized rather than erased.
        </p>
      </div>
    </div>
  );
}
