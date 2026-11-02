"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";

interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  logo_path?: string | null;
  description: string | null;
  is_active: boolean;
  products_count?: number;
}

export default function BrandsAdmin() {
  return (
    <ResourcePage<Brand>
      title="Marques"
      description="N’utilisez que des marques dont vous détenez les droits ou une autorisation de revente."
      singular="Marque"
      endpoint="/admin/brands"
      defaults={{ name: "", slug: "", logo: null, description: "", is_active: true }}
      toForm={(b) => ({ ...b, logo: b.logo_path ?? null })}
      columns={[
        { label: "Nom", render: (b) => <span className="font-medium">{b.name}</span> },
        { label: "Produits", render: (b) => b.products_count ?? 0 },
        { label: "Statut", render: (b) => (b.is_active ? <Badge tone="success">Active</Badge> : <Badge>Inactive</Badge>) },
      ]}
      fields={[
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "logo", label: "Logo", type: "image", folder: "brands" },
        { name: "is_active", label: "Active", type: "checkbox" },
      ]}
    />
  );
}
