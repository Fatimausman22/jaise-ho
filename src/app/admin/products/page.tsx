import { getProducts } from "@/lib/db/queries";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default function AdminProductsPage() {
  const products = getProducts({ includeUnpublished: true });
  return <AdminProductsClient initialProducts={products} />;
}
