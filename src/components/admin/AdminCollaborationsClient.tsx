"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDatePK } from "@/lib/utils";

interface Submission {
  id: string;
  applicant_name: string;
  email: string;
  phone: string | null;
  brand_name: string | null;
  collaboration_type: string;
  idea_title: string;
  description: string;
  target_category: string;
  portfolio_url: string | null;
  status: string;
  internal_notes: string | null;
  public_credit_name: string | null;
  license_terms_recorded: number;
  created_at: string;
  files: { id: string; file_name: string; file_url: string }[];
}

export function AdminCollaborationsClient({ submissions }: { submissions: Submission[] }) {
  const router = useRouter();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [edits, setEdits] = useState<
    Record<string, { status: string; internalNotes: string; publicCreditName: string; licenseTermsRecorded: boolean }>
  >(() =>
    Object.fromEntries(
      submissions.map((s) => [
        s.id,
        {
          status: s.status,
          internalNotes: s.internal_notes || "",
          publicCreditName: s.public_credit_name || "",
          licenseTermsRecorded: Boolean(s.license_terms_recorded),
        },
      ])
    )
  );

  async function save(id: string) {
    const patch = edits[id];
    if (!patch) return;
    setSavingId(id);
    await fetch("/api/admin/collaborations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    setSavingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Collaboration Submissions ({submissions.length})
      </h1>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-8 text-sm text-[var(--color-muted)]">
          No collaboration proposals received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => {
            const ed = edits[s.id];
            return (
              <div key={s.id} className="rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-[var(--color-terracotta)]">
                      {s.collaboration_type.replace(/_/g, " ")} · {s.target_category}
                    </p>
                    <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
                      {s.idea_title}
                    </h2>
                    <p className="text-xs text-[var(--color-muted)]">
                      {s.applicant_name} {s.brand_name ? `(${s.brand_name})` : ""} · {s.email}{" "}
                      {s.phone ? `· ${s.phone}` : ""} · {formatDatePK(s.created_at)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--color-ivory)] px-3 py-1 text-xs font-semibold uppercase text-[var(--color-plum)]">
                    {s.status.replace(/_/g, " ")}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm text-[var(--color-charcoal)]">{s.description}</p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs">
                  {s.portfolio_url && (
                    <a href={s.portfolio_url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--color-plum)] underline">
                      Portfolio Link ↗
                    </a>
                  )}
                  {s.files.map((f) => (
                    <a key={f.id} href={f.file_url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--color-terracotta)] underline">
                      Attachment: {f.file_name} ↗
                    </a>
                  ))}
                </div>

                <div className="mt-4 grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-3">
                  <select
                    value={ed.status}
                    onChange={(e) => setEdits((p) => ({ ...p, [s.id]: { ...ed, status: e.target.value } }))}
                    className="rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs"
                  >
                    {["new", "in_review", "need_more_info", "accepted", "declined", "archived"].map((st) => (
                      <option key={st} value={st}>{st.replace(/_/g, " ").toUpperCase()}</option>
                    ))}
                  </select>
                  <input
                    placeholder="Agreed public credit name (if selected)"
                    value={ed.publicCreditName}
                    onChange={(e) => setEdits((p) => ({ ...p, [s.id]: { ...ed, publicCreditName: e.target.value } }))}
                    className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={ed.licenseTermsRecorded}
                      onChange={(e) => setEdits((p) => ({ ...p, [s.id]: { ...ed, licenseTermsRecorded: e.target.checked } }))}
                      className="rounded accent-[var(--color-plum)]"
                    />
                    Written licence &amp; permission recorded
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Internal review notes..."
                    value={ed.internalNotes}
                    onChange={(e) => setEdits((p) => ({ ...p, [s.id]: { ...ed, internalNotes: e.target.value } }))}
                    className="sm:col-span-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                  />
                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={savingId === s.id}
                      onClick={() => save(s.id)}
                      className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white"
                    >
                      {savingId === s.id ? "Saving..." : "Save Review"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
