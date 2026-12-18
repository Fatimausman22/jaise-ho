import { getFaqs, getSizeCharts } from "@/lib/db/queries";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

export default function AdminContentPage() {
  return <AdminContentClient faqs={getFaqs(false)} sizeCharts={getSizeCharts()} />;
}
