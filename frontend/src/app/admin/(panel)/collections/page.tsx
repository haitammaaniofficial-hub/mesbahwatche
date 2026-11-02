"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import { useResource } from "@/lib/admin/use-resource";
import type { Collection, Paginated, ProductCard } from "@/lib/types";

export default function CollectionsAdmin() {
  const { data: products } = useResource<Paginated<ProductCard>>("/admin/products?per_page=200&sort=name");
  const options = (products?.data ?? []).map((p) => ({ value: p.id, label: p.name }));

  return (
    <ResourcePage<Collection>
      title="Collections"
      description="Sélections éditoriales mises en avant sur la boutique."
      singular="Collection"
      endpoint="/admin/collections"
      loadDetail
      defaults={{ name: "", slug: "", tagline: "", description: "", image: null, is_featured: false, is_active: true, position: 0, seo_title: "", seo_description: "", product_ids: [] }}
      toForm={(c) => ({ ...c, image: (c as Collection & { image_path?: string }).image_path ?? null, product_ids: c.product_ids ?? [], seo_title: c.seo.title ?? "", seo_description: c.seo.description ?? "" })}
      columns={[
        { label: "Nom", render: (c) => <span className="font-medium">{c.name}</span> },
        { label: "Produits", render: (c) => c.products_count ?? 0 },
        { label: "Statut", render: (c) => <span className="flex gap-1">{c.is_active ? <Badge tone="success">Active</Badge> : <Badge>Masquée</Badge>}{c.is_featured && <Badge tone="accent">À la une</Badge>}</span> },
      ]}
      fields={[
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text" },
        { name: "tagline", label: "Accroche", type: "text", wide: true },
        { name: "description", label: "Description", type: "textarea" },
        { name: "image", label: "Image", type: "image", folder: "collections" },
        { name: "product_ids", label: "Produits", type: "multiselect", options },
        { name: "position", label: "Ordre", type: "number" },
        { name: "seo_title", label: "Titre SEO", type: "text" },
        { name: "seo_description", label: "Description SEO", type: "text", wide: true },
        { name: "is_featured", label: "Mettre à la une (page d’accueil)", type: "checkbox" },
        { name: "is_active", label: "Visible", type: "checkbox" },
      ]}
    />
  );
}
