"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import { useResource } from "@/lib/admin/use-resource";
import type { Category, Paginated } from "@/lib/types";

export default function CategoriesAdmin() {
  const { data: all } = useResource<Paginated<Category>>("/admin/categories?per_page=200");
  const options = (all?.data ?? []).map((c) => ({ value: c.id, label: c.name }));
  const names = new Map(options.map((o) => [o.value, o.label]));

  return (
    <ResourcePage<Category>
      title="Catégories"
      singular="Catégorie"
      endpoint="/admin/categories"
      defaults={{ name: "", slug: "", parent_id: null, description: "", image: null, position: 0, is_active: true, seo_title: "", seo_description: "" }}
      toForm={(c) => ({ ...c, image: (c as Category & { image_path?: string }).image_path ?? null, seo_title: c.seo.title ?? "", seo_description: c.seo.description ?? "" })}
      columns={[
        { label: "Nom", render: (c) => <span className="font-medium">{c.name}</span> },
        { label: "Parent", render: (c) => (c.parent_id ? names.get(c.parent_id) : <span className="text-subtle">—</span>) },
        { label: "Produits", render: (c) => c.products_count ?? 0 },
        { label: "Statut", render: (c) => (c.is_active ? <Badge tone="success">Active</Badge> : <Badge>Masquée</Badge>) },
      ]}
      fields={[
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "slug", label: "Slug (URL)", type: "text", hint: "Généré automatiquement si vide." },
        { name: "parent_id", label: "Catégorie parente", type: "select", options, nullable: true },
        { name: "position", label: "Ordre d’affichage", type: "number" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "image", label: "Image", type: "image", folder: "categories" },
        { name: "seo_title", label: "Titre SEO", type: "text" },
        { name: "seo_description", label: "Description SEO", type: "text" },
        { name: "is_active", label: "Visible sur la boutique", type: "checkbox" },
      ]}
    />
  );
}
