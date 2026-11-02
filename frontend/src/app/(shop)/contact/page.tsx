import { Clock, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/content/contact-form";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { PageHeader } from "@/components/shop/page-header";
import { buttonClass } from "@/components/ui/button";
import { getSettings } from "@/lib/api/catalog";
import { cn } from "@/lib/cn";
import { formatPhone, whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur un produit ou une commande ? Contactez Mesbah Watches sur WhatsApp, par téléphone ou via le formulaire.",
  alternates: { canonical: "/contact" },
};

const HOURS = [
  { channel: "WhatsApp", days: "7 jours sur 7", time: "9 h – 21 h" },
  { channel: "Téléphone", days: "Lundi – Samedi", time: "9 h – 19 h" },
  { channel: "Téléphone", days: "Dimanche", time: "Fermé" },
];

export default async function ContactPage() {
  const s = await getSettings();
  const wa = whatsappLink(s["contact.whatsapp"], "Bonjour Mesbah Watches !");
  const phone = (s["contact.phone"] || s["contact.whatsapp"] || "").replace(/^\+212/, "0");

  return (
    <>
      <PageHeader
        eyebrow="Nous contacter"
        title="Une question ? Nous sommes là."
        description="Notre équipe vous répond rapidement — par WhatsApp, par téléphone ou par e-mail. Un conseil sur une montre, une commande en cours, un retour : écrivez-nous."
        crumbs={[{ label: "Contact" }]}
      />

      <div className="container-luxe pb-24">
        <div className="grid gap-5 md:grid-cols-2">
          {wa && (
            <div className="rounded-2xl border border-accent/35 bg-accent-soft/60 p-6">
              <WhatsAppIcon className="size-6 text-accent" />
              <h2 className="mt-4 text-lg font-semibold">WhatsApp</h2>
              <p className="mt-1 text-sm text-muted">Le plus rapide — réponse en moins d’une heure</p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(buttonClass("primary", "md"), "mt-6 h-12 w-full")}>
                Écrire maintenant
              </a>
            </div>
          )}
          {phone && (
            <div className="rounded-2xl border border-border bg-surface p-6">
              <Phone className="size-5 text-accent" strokeWidth={1.5} />
              <h2 className="mt-4 text-lg font-semibold">Téléphone</h2>
              <p className="mt-1 text-sm text-muted">Du lundi au samedi, 9 h – 19 h</p>
              <a href={`tel:${phone.replace(/\s/g, "")}`} className={cn(buttonClass("accent", "md"), "mt-6 h-12 w-full")}>
                {formatPhone(phone)}
              </a>
            </div>
          )}
        </div>

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
          <section className="rounded-2xl border border-border bg-surface p-6 md:p-8">
            <h2 className="flex items-center gap-3 text-lg font-semibold">
              <Clock className="size-5 text-accent" strokeWidth={1.5} />
              Nos horaires
            </h2>
            <dl className="mt-6 divide-y divide-border">
              {HOURS.map((h) => (
                <div key={h.days} className="flex items-center gap-4 py-3.5 text-sm">
                  <dt className="w-20 shrink-0 font-medium">{h.channel}</dt>
                  <dd className="flex-1 text-muted">{h.days}</dd>
                  <dd className="text-muted">{h.time}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm leading-relaxed text-muted">
              Sur WhatsApp, nous répondons généralement en moins d’une heure.
              {s["contact.email"] && <> Par e-mail (<a href={`mailto:${s["contact.email"]}`} className="underline underline-offset-2 hover:text-fg">{s["contact.email"]}</a>), sous 24 heures ouvrées.</>}
            </p>
            <p className="mt-5 flex items-center gap-2.5 text-sm font-medium">
              <MapPin className="size-4 shrink-0 text-accent" strokeWidth={1.5} />
              {s["contact.address"] || "Basés au Maroc — livraison dans tout le pays."}
            </p>
          </section>

          <section>
            <h2 className="font-display text-3xl tracking-tight">Ou écrivez-nous directement</h2>
            <p className="mb-6 mt-2 text-sm text-muted">Quatre champs, pas de compte à créer.</p>
            <ContactForm whatsapp={wa} />
          </section>
        </div>
      </div>
    </>
  );
}
