"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FieldControl, type FieldDef } from "@/components/admin/fields";
import { AdminPageHeader, Card } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { useResource } from "@/lib/admin/use-resource";

type Grouped = Record<string, Record<string, unknown>>;

const SECTIONS: { title: string; description?: string; fields: FieldDef[] }[] = [
  {
    title: "Boutique",
    fields: [
      { name: "store.name", label: "Nom de la boutique", type: "text" },
      { name: "store.tagline", label: "Signature", type: "text" },
      { name: "store.legal_name", label: "Raison sociale (factures)", type: "text" },
      { name: "store.tax_id", label: "ICE / identifiant fiscal", type: "text" },
      { name: "store.copyright", label: "Mention de copyright", type: "text", wide: true },
      { name: "store.logo", label: "Logo", type: "image", folder: "settings" },
      { name: "store.favicon", label: "Favicon", type: "image", folder: "settings" },
    ],
  },
  {
    title: "Contact",
    fields: [
      { name: "contact.whatsapp", label: "WhatsApp (format international)", type: "text", placeholder: "+2126…" },
      { name: "contact.phone", label: "Téléphone", type: "text" },
      { name: "contact.email", label: "E-mail", type: "text" },
      { name: "contact.hours", label: "Horaires", type: "text" },
      { name: "contact.address", label: "Adresse", type: "text", wide: true },
    ],
  },
  {
    title: "Réseaux sociaux",
    fields: [
      { name: "social.instagram", label: "Instagram (URL)", type: "text" },
      { name: "social.tiktok", label: "TikTok (URL)", type: "text" },
      { name: "social.facebook", label: "Facebook (URL)", type: "text" },
    ],
  },
  {
    title: "Livraison & politiques",
    description: "Les tarifs se gèrent dans Livraison. Ces valeurs sont affichées près des boutons d’achat : ne renseignez que des règles confirmées.",
    fields: [
      { name: "shipping.delivery_delay", label: "Délai de livraison affiché", type: "text" },
      { name: "shipping.cities", label: "Villes proposées (saisie de la ville)", type: "tags", wide: true },
      { name: "policy.exchange_window_hours", label: "Délai d’échange (heures)", type: "number" },
      { name: "policy.exchange_fee", label: "Frais d’échange hors défaut (MAD)", type: "number" },
      { name: "policy.refunds_accepted", label: "Remboursements acceptés", type: "checkbox" },
      { name: "announcement.text", label: "Bandeau d’annonce", type: "text", wide: true },
      { name: "announcement.enabled", label: "Afficher le bandeau d’annonce", type: "checkbox" },
      { name: "offer.trio_enabled", label: "Offre 1+1=3 active (le moins cher de 3 articles offert)", type: "checkbox", wide: true },
    ],
  },
  {
    title: "Paiement, taxes & devise",
    fields: [
      { name: "payments.enabled_methods", label: "Moyens de paiement actifs (codes)", type: "tags", hint: "cod = paiement à la livraison ; stripe = carte (nécessite configuration)" },
      { name: "currency.code", label: "Devise", type: "text" },
      { name: "tax.rate", label: "Taux de TVA (%)", type: "number" },
      { name: "tax.enabled", label: "Afficher la TVA", type: "checkbox" },
      { name: "tax.prices_include_tax", label: "Prix saisis TTC", type: "checkbox" },
    ],
  },
  {
    title: "E-mails & avis",
    fields: [
      { name: "email.order_notification_address", label: "E-mail de notification des commandes", type: "text" },
      { name: "email.from_name", label: "Nom d’expéditeur", type: "text" },
      { name: "reviews.require_purchase", label: "Exiger une commande livrée pour publier un avis", type: "checkbox", wide: true },
    ],
  },
];

export default function SettingsPage() {
  const { data, error } = useResource<{ data: Grouped }>("/admin/settings");
  const [edits, setEdits] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const values = data ? { ...Object.assign({}, ...Object.values(data.data)), ...edits } : null;

  if (error) return <p className="text-danger">{error}</p>;
  if (!values) return <Skeleton className="h-[70vh] w-full" />;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          await api.put("/admin/settings", { settings: values });
          toast.success("Paramètres enregistrés");
        } catch (err) {
          toast.error(errorMessage(err));
        } finally {
          setSaving(false);
        }
      }}
    >
      <AdminPageHeader title="Paramètres" actions={<Button type="submit" size="sm" loading={saving}>Enregistrer</Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        {SECTIONS.map((s) => (
          <Card key={s.title} title={s.title}>
            {s.description && <p className="-mt-2 mb-4 text-xs text-muted">{s.description}</p>}
            <div className="grid gap-5 sm:grid-cols-2">
              {s.fields.map((f) => (
                <FieldControl key={f.name} def={f} values={values} setValue={(name, v) => setEdits((cur) => ({ ...cur, [name]: v }))} />
              ))}
            </div>
          </Card>
        ))}
      </div>
    </form>
  );
}
