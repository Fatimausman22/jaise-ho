"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, Ruler } from "lucide-react";
import { inchesToCm } from "@/lib/utils";
import type { SizeChartRecord } from "@/lib/db/queries";

interface SizeGuideViewerProps {
  charts: SizeChartRecord[];
  compact?: boolean;
}

export function SizeGuideViewer({ charts, compact = false }: SizeGuideViewerProps) {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [activeChartId, setActiveChartId] = useState<string>(charts[0]?.id || "");
  const [chestInput, setChestInput] = useState("");

  const activeChart = charts.find((c) => c.id === activeChartId) || charts[0];

  function formatVal(val: number | null): string {
    if (val === null || val === undefined) return "—";
    if (unit === "in") return `${val}″`;
    return `${inchesToCm(val)} cm`;
  }

  // Voluntary measurement-based helper (NEVER asks for weight, NEVER stores input)
  const parsedChest = Number.parseFloat(chestInput);
  const chestInInches =
    Number.isFinite(parsedChest) && parsedChest > 0
      ? unit === "in"
        ? parsedChest
        : parsedChest / 2.54
      : null;

  const matchedRow =
    chestInInches && activeChart
      ? activeChart.rows.find((r) => r.chest_in >= chestInInches) ||
        activeChart.rows[activeChart.rows.length - 1]
      : null;

  if (!activeChart) {
    return (
      <p className="text-sm text-[var(--color-muted)]">
        No size charts configured yet.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {charts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveChartId(c.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                c.id === activeChart.id
                  ? "bg-[var(--color-plum)] text-white"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:border-[var(--color-plum)]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="Measurement unit"
          className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-ivory)] p-1 text-xs font-semibold"
        >
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`rounded-full px-3 py-1 ${
              unit === "in" ? "bg-[var(--color-plum)] text-white" : "text-[var(--color-charcoal)]"
            }`}
          >
            Inches (″)
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`rounded-full px-3 py-1 ${
              unit === "cm" ? "bg-[var(--color-plum)] text-white" : "text-[var(--color-charcoal)]"
            }`}
          >
            Centimetres (cm)
          </button>
        </div>
      </div>

      {/* Measurement Convention & Transparency Banner */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--color-plum)] px-2.5 py-0.5 text-xs font-semibold text-white">
            {activeChart.measurement_method === "finished_garment"
              ? "Finished-Garment Measurements"
              : "Body Measurements"}
          </span>
          <span className="text-xs font-medium text-[var(--color-muted)]">
            Chest range starts at 23 inches onwards
          </span>
        </div>
        <p className="mt-2 text-sm text-[var(--color-charcoal)]">{activeChart.fit_guidance}</p>
        {!activeChart.convention_confirmed && (
          <p className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Pre-launch owner note:</strong> Admin can confirm or update whether &ldquo;23 inches onwards&rdquo; represents flat garment chest width or full chest measurement in Admin → Size Charts before publishing live inventory.
            </span>
          </p>
        )}
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-white">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-xs font-semibold uppercase tracking-wider text-[var(--color-plum)]">
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Chest ({unit})</th>
              <th className="px-4 py-3">Waist ({unit})</th>
              <th className="px-4 py-3">Hip ({unit})</th>
              <th className="px-4 py-3">Shoulder ({unit})</th>
              <th className="px-4 py-3">Sleeve ({unit})</th>
              <th className="px-4 py-3">Length ({unit})</th>
              <th className="px-4 py-3">Fit Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {activeChart.rows.map((row) => (
              <tr
                key={row.id}
                className={
                  matchedRow?.id === row.id
                    ? "bg-[var(--color-sage-soft)]/70 font-semibold"
                    : "hover:bg-[var(--color-ivory)]/40"
                }
              >
                <td className="px-4 py-3 font-semibold text-[var(--color-plum)]">
                  {row.size_label}
                </td>
                <td className="px-4 py-3">{formatVal(row.chest_in)}</td>
                <td className="px-4 py-3">{formatVal(row.waist_in)}</td>
                <td className="px-4 py-3">{formatVal(row.hip_in)}</td>
                <td className="px-4 py-3">{formatVal(row.shoulder_in)}</td>
                <td className="px-4 py-3">{formatVal(row.sleeve_in)}</td>
                <td className="px-4 py-3">{formatVal(row.length_in)}</td>
                <td className="px-4 py-3 text-xs text-[var(--color-muted)]">{row.notes || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Voluntary Measurement Helper (NOT stored, NO weight questions) */}
      {!compact && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-border)] bg-white p-5">
            <h3 className="flex items-center gap-2 font-editorial text-lg font-semibold text-[var(--color-plum)]">
              <Ruler className="h-4 w-4" />
              How to Measure
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
              {activeChart.how_to_measure}
            </p>
            <p className="mt-3 text-xs text-[var(--color-muted)]">
              Between two sizes?{" "}
              <Link href="/contact" className="font-semibold text-[var(--color-plum)] underline">
                Contact our support team
              </Link>{" "}
              with your preferred garment measurement and we&apos;ll help you compare.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-white p-5">
            <h3 className="font-editorial text-lg font-semibold text-[var(--color-plum)]">
              Optional Measurement Matcher
            </h3>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Enter your preferred chest measurement ({unit}) voluntarily to highlight the nearest row above. Nothing you type here is stored or shared.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <input
                type="number"
                step="0.5"
                min={unit === "in" ? 23 : 58}
                value={chestInput}
                onChange={(e) => setChestInput(e.target.value)}
                placeholder={unit === "in" ? "e.g. 27" : "e.g. 68.5"}
                aria-label={`Chest measurement in ${unit}`}
                className="w-36 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm"
              />
              {matchedRow && (
                <span className="rounded-full bg-[var(--color-sage-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-charcoal)]">
                  Closest match: {matchedRow.size_label} ({formatVal(matchedRow.chest_in)} chest)
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
