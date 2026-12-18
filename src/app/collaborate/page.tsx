import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/db/queries";
import { CollaborationForm } from "@/components/collaborate/CollaborationForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collaborate With Jaise Ho",
  description:
    "Pitch a brand partnership, independent garment design, illustration, or capsule collection to Jaise Ho with full attribution and fair licensing.",
};

export default function CollaboratePage() {
  const settings = getSiteSettings();
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-sage-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-plum)]">
          <Sparkles className="h-3.5 w-3.5" />
          Open to Brands &amp; Individual Creatives
        </span>
        <h1 className="mt-3 font-editorial text-4xl font-semibold text-[var(--color-plum)] sm:text-5xl">
          Have a design idea? Create with Jaise Ho.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--color-muted)]">
          We love building inclusive fashion alongside Pakistani designers, illustrators, print artists, creators, and aligned brands. Selected pieces can feature a &ldquo;Designed in collaboration with...&rdquo; credit on our storefront.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6 sm:p-8 lg:col-span-8">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Submit Your Proposal
          </h2>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Submissions are kept private and reviewed only by the Jaise Ho team.
          </p>
          <div className="mt-6">
            <CollaborationForm />
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6 text-sm">
            <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
              Creator Rights &amp; Attribution
            </h2>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--color-muted)]">
              {settings.policies.collaborationTerms}
            </p>
            <ul className="mt-4 space-y-2 text-xs text-[var(--color-charcoal)]">
              <li>• Your submission stays private by default.</li>
              <li>• You keep ownership of your submitted concept.</li>
              <li>• Written licence, attribution, and compensation terms are agreed before any production.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
