import type { Metadata } from "next";
import { getSizeCharts } from "@/lib/db/queries";
import { SizeGuideViewer } from "@/components/size-guide/SizeGuideViewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inclusive Size Guide (23″ Chest Onwards)",
  description:
    "Clear garment and body measurement charts starting from 23 inches chest onwards in inches and centimetres. No weight-based sizing.",
};

export default function SizeGuidePage() {
  const charts = getSizeCharts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
          Inclusive Fit System
        </p>
        <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
          Jaise Ho Size Guide
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--color-muted)]">
          We design around real measurements, not arbitrary labels or weight assumptions. Our charts begin at <strong>23 inches chest measurement and extend upward</strong>, with every chart stating clearly whether values represent finished-garment measurements or body measurements.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-[var(--color-border)] bg-white p-6 sm:p-8">
        <SizeGuideViewer charts={charts} />
      </div>
    </div>
  );
}
