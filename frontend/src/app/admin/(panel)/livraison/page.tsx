"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/format";
import type { ShippingMethod } from "@/lib/types";

export default function ShippingAdmin() {
  return (
    <ResourcePage<ShippingMethod>
      title="Livraison"
      description="Laissez le tarif vide s’il est confirmé par téléphone : aucun frais n’est alors affiché au client."
      singular="Mode de livraison"
      endpoint="/admin/shipping-methods"
      searchable={false}
      defaults={{ code: "", name: "", description: "", fee: null, free_shipping_threshold: null, estimated_delivery: "", cities: [], is_active: true, position: 0 }}
      columns={[
        { label: "Nom", render: (m) => <span className="font-medium">{m.name}</span> },
        { label: "Tarif", render: (m) => (m.fee === null ? <span className="text-warning">À confirmer par téléphone</span> : formatMoney(m.fee)) },
        { label: "Offerte dès", render: (m) => (m.free_shipping_threshold ? formatMoney(m.free_shipping_threshold) : "—") },
        { label: "Délai", render: (m) => m.estimated_delivery ?? "—" },
        { label: "Statut", render: (m) => (m.is_active ? <Badge tone="success">Actif</Badge> : <Badge>Inactif</Badge>) },
      ]}
      fields={[
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "code", label: "Code interne", type: "text", required: true },
        { name: "fee", label: "Tarif (MAD)", type: "number", hint: "Vide = confirmé par téléphone" },
        { name: "free_shipping_threshold", label: "Offerte à partir de (MAD)", type: "number" },
        { name: "estimated_delivery", label: "Délai affiché", type: "text", placeholder: "24 à 48 heures" },
        { name: "position", label: "Ordre", type: "number" },
        { name: "description", label: "Description", type: "text", wide: true },
        { name: "cities", label: "Villes desservies (vide = toutes)", type: "tags", wide: true },
        { name: "is_active", label: "Actif", type: "checkbox" },
      ]}
    />
  );
}
