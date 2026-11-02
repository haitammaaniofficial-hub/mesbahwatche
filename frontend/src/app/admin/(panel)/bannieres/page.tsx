"use client";

import Image from "next/image";
import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import type { Banner } from "@/lib/types";

type AdminBanner = Banner & { image_path: string | null; mobile_image_path: string | null; position: number; is_active: boolean; starts_at: string | null; ends_at: string | null };

const PLACEMENTS = [
  { value: "hero", label: "Hero (accueil)" },
  { value: "promo", label: "Bannière promotionnelle" },
  { value: "story", label: "Histoire / éditorial" },
  { value: "social", label: "Galerie réseaux sociaux" },
];

export default function BannersAdmin() {
  return (
    <ResourcePage<AdminBanner>
      title="Bannières"
      description="Hero, bannières promotionnelles et galerie Instagram de la page d’accueil."
      singular="Bannière"
      endpoint="/admin/banners"
      searchable={false}
      defaults={{ placement: "hero", eyebrow: "", title: "", subtitle: "", cta_label: "", cta_url: "", image: null, mobile_image: null, theme: "dark", position: 0, is_active: true, starts_at: null, ends_at: null }}
      toForm={(b) => ({ ...b, image: b.image_path, mobile_image: b.mobile_image_path })}
      columns={[
        { label: "Visuel", render: (b) => <span className="relative block h-12 w-20 overflow-hidden bg-surface-2">{b.image && <Image src={b.image} alt="" fill sizes="80px" className="object-cover" />}</span> },
        { label: "Titre", render: (b) => <span className="font-medium">{b.title}</span> },
        { label: "Emplacement", render: (b) => PLACEMENTS.find((p) => p.value === b.placement)?.label },
        { label: "Statut", render: (b) => (b.is_active ? <Badge tone="success">Active</Badge> : <Badge>Masquée</Badge>) },
      ]}
      fields={[
        { name: "placement", label: "Emplacement", type: "select", required: true, options: PLACEMENTS },
        { name: "theme", label: "Thème", type: "select", required: true, options: [{ value: "dark", label: "Sombre" }, { value: "light", label: "Clair" }] },
        { name: "eyebrow", label: "Sur-titre", type: "text" },
        { name: "title", label: "Titre", type: "text", required: true },
        { name: "subtitle", label: "Sous-titre", type: "textarea" },
        { name: "cta_label", label: "Texte du bouton", type: "text" },
        { name: "cta_url", label: "Lien du bouton", type: "text", placeholder: "/boutique" },
        { name: "image", label: "Image", type: "image", folder: "banners" },
        { name: "mobile_image", label: "Image mobile", type: "image", folder: "banners" },
        { name: "starts_at", label: "Début", type: "datetime" },
        { name: "ends_at", label: "Fin", type: "datetime" },
        { name: "position", label: "Ordre", type: "number" },
        { name: "is_active", label: "Active", type: "checkbox" },
      ]}
    />
  );
}
