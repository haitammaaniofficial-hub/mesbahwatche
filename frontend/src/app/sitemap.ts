import type { MetadataRoute } from "next";
import { getCategories, getCollections, getProducts } from "@/lib/api/catalog";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/boutique", "/hommes", "/femmes", "/packs", "/cadeaux/pour-lui", "/cadeaux/pour-elle", "/collections", "/offres", "/contact", "/a-propos", "/faq", "/livraison-paiement", "/retours-echanges", "/conditions", "/confidentialite"];
  const [categories, collections] = await Promise.all([getCategories(), getCollections()]);

  const products = [];
  for (let page = 1; page <= 20; page++) {
    const res = await getProducts({ per_page: "48", page: String(page), sort: "newest" });
    products.push(...res.data);
    if (page >= res.meta.last_page) break;
  }

  return [
    ...statics.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...categories.flatMap((c) => [c, ...(c.children ?? [])]).map((c) => ({ url: `${SITE_URL}/categorie/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...collections.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: `${SITE_URL}/produit/${p.slug}`, changeFrequency: "daily" as const, priority: 0.8, images: p.image ? [p.image.url] : undefined })),
  ];
}
