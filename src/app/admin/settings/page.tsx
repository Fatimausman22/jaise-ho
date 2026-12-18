import { getSiteSettings } from "@/lib/db/queries";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  return <AdminSettingsClient settings={getSiteSettings()} />;
}
