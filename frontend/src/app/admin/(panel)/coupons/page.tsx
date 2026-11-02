"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney } from "@/lib/format";

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  type: "percentage" | "fixed";
  value: number;
  min_subtotal: number | null;
  max_discount: number | null;
  usage_limit: number | null;
  usage_limit_per_customer: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export default function CouponsAdmin() {
  return (
    <ResourcePage<Coupon>
      title="Codes promo"
      description="Réductions en pourcentage ou montant fixe, avec dates, limites d’utilisation et minimum d’achat."
      singular="Code promo"
      endpoint="/admin/coupons"
      defaults={{ code: "", description: "", type: "percentage", value: 10, min_subtotal: null, max_discount: null, usage_limit: null, usage_limit_per_customer: 1, starts_at: null, expires_at: null, is_active: true }}
      columns={[
        { label: "Code", render: (c) => <span className="font-mono font-medium">{c.code}</span> },
        { label: "Réduction", render: (c) => (c.type === "percentage" ? `${c.value} %` : formatMoney(c.value)) },
        { label: "Minimum", render: (c) => (c.min_subtotal ? formatMoney(c.min_subtotal) : "—") },
        { label: "Utilisations", render: (c) => `${c.used_count}${c.usage_limit ? ` / ${c.usage_limit}` : ""}` },
        { label: "Expire", render: (c) => (c.expires_at ? formatDate(c.expires_at) : "—") },
        {
          label: "Statut",
          render: (c) => {
            const expired = c.expires_at && new Date(c.expires_at) < new Date();
            return !c.is_active ? <Badge>Inactif</Badge> : expired ? <Badge tone="danger">Expiré</Badge> : <Badge tone="success">Actif</Badge>;
          },
        },
      ]}
      fields={[
        { name: "code", label: "Code", type: "text", required: true, hint: "Lettres, chiffres, - et _." },
        { name: "type", label: "Type", type: "select", required: true, options: [{ value: "percentage", label: "Pourcentage" }, { value: "fixed", label: "Montant fixe (MAD)" }] },
        { name: "value", label: "Valeur", type: "number", required: true },
        { name: "min_subtotal", label: "Minimum d’achat (MAD)", type: "number" },
        { name: "max_discount", label: "Réduction maximale (MAD)", type: "number" },
        { name: "usage_limit", label: "Utilisations totales max.", type: "number" },
        { name: "usage_limit_per_customer", label: "Utilisations max. par client", type: "number" },
        { name: "starts_at", label: "Début", type: "datetime" },
        { name: "expires_at", label: "Expiration", type: "datetime" },
        { name: "description", label: "Description interne", type: "text", wide: true },
        { name: "is_active", label: "Actif", type: "checkbox" },
      ]}
    />
  );
}
