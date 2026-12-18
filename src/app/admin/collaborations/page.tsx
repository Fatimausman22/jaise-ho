import { getDb, normalizeRows } from "@/lib/db/client";
import { AdminCollaborationsClient } from "@/components/admin/AdminCollaborationsClient";

export const dynamic = "force-dynamic";

export default function AdminCollaborationsPage() {
  const db = getDb();
  const subs = normalizeRows<{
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
  }>(db.prepare(`SELECT * FROM collaboration_submissions ORDER BY created_at DESC`).all());

  const files = normalizeRows<{ id: string; submission_id: string; file_name: string; file_url: string }>(
    db.prepare(`SELECT id, submission_id, file_name, file_url FROM collaboration_files`).all()
  );

  const hydrated = subs.map((s) => ({
    ...s,
    files: files.filter((f) => f.submission_id === s.id),
  }));

  return <AdminCollaborationsClient submissions={hydrated} />;
}
