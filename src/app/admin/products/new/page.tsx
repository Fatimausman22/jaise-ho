import { getCategories, getSizeCharts } from "@/lib/db/queries";
import { AdminNewProductForm } from "@/components/admin/AdminNewProductForm";

export const dynamic = "force-dynamic";

export default function AdminNewProductPage() {
  const categories = getCategories(false);
  const sizeCharts = getSizeCharts();
  return <AdminNewProductForm categories={categories} sizeCharts={sizeCharts} />;
}
