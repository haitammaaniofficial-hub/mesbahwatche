"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { Page } from "@/lib/types";

export default function PagesAdmin() {
  return (
    <ResourcePage<Page>
      title="Pages"
      description="À propos, livraison & paiement, retours & échanges, CGV, confidentialité. Contenu au format Markdown."
      singular="Page"
      endpoint="/admin/pages"
      defaults={{ slug: "", title: "", body: "", seo_title: "", seo_description: "", is_published: true }}
      toForm={(p) => ({ ...p, seo_title: p.seo.title ?? "", seo_description: p.seo.description ?? "" })}
      columns={[
        { label: "Titre", render: (p) => <span className="font-medium">{p.title}</span> },
        { label: "URL", render: (p) => <span className="font-mono text-xs">/{p.slug}</span> },
        { label: "Mise à jour", render: (p) => formatDate(p.updated_at) },
        { label: "Statut", render: (p) => (p.is_published ? <Badge tone="success">Publiée</Badge> : <Badge>Brouillon</Badge>) },
      ]}
      fields={[
        { name: "title", label: "Titre", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true },
        { name: "body", label: "Contenu (Markdown)", type: "markdown", required: true, hint: "## Titre, **gras**, - liste, [lien](/contact)" },
        { name: "seo_title", label: "Titre SEO", type: "text" },
        { name: "seo_description", label: "Description SEO", type: "text" },
        { name: "is_published", label: "Publiée", type: "checkbox" },
      ]}
    />
  );
}
