import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/shop",
    "/shop/women",
    "/shop/men",
    "/size-guide",
    "/about",
    "/collaborate",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/privacy",
    "/terms",
    "/track-order",
  ];

  const categories = getCategories(true).map((c) => `/category/${c.slug}`);
  const products = getProducts({ includeUnpublished: false }).map((p) => `/product/${p.slug}`);

  return [...staticRoutes, ...categories, ...products].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
