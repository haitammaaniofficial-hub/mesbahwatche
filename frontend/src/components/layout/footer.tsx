import { Phone, Wallet } from "lucide-react";
import Link from "next/link";
import { formatPhone, whatsappLink } from "@/lib/format";
import { FOOTER_LINKS } from "@/lib/site";
import type { PaymentMethod, PublicSettings } from "@/lib/types";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { trustItems } from "@/components/home/value-props";
import { InstagramIcon, TikTokIcon, FacebookIcon, WhatsAppIcon } from "./social-icons";
import { BackToTop } from "./back-to-top";
import { Logo } from "./logo";

function Column({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="eyebrow mb-5 text-inverse-muted">{title}</h3>
      <ul className="space-y-3 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-inverse-fg/80 transition-colors hover:text-accent">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ settings, payments, year }: { settings: PublicSettings; payments: PaymentMethod[]; year: number }) {
  const wa = whatsappLink(settings["contact.whatsapp"], "Bonjour Mesbah Watches, j’ai une question avant de commander.");
  const phone = settings["contact.phone"] ?? settings["contact.whatsapp"];
  const hasCod = payments.some((p) => p.code === "cod");
  const trust = trustItems(settings, payments).slice(0, 4);
  const socials = [
    { href: settings["social.instagram"], label: "Instagram", Icon: InstagramIcon },
    { href: settings["social.tiktok"], label: "TikTok", Icon: TikTokIcon },
    { href: settings["social.facebook"], label: "Facebook", Icon: FacebookIcon },
  ].filter((s) => s.href);

  return (
    <footer className="bg-inverse text-inverse-fg">
      {/* Trust strip */}
      <div className="border-b border-white/10">
        <ul className="container-luxe grid grid-cols-2 gap-x-6 gap-y-7 py-8 lg:grid-cols-4 lg:py-9">
          {trust.map(({ icon: Icon, title, text, href }) => (
            <li key={title}>
              <Link href={href} className="group flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-accent/40 text-accent transition-colors group-hover:bg-accent/10">
                  <Icon className="size-[1.1rem]" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-medium">{title}</span>
                  <span className="mt-1 block text-xs leading-snug text-inverse-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -left-40 size-[36rem] bg-accent/10 blur-3xl"
        />

        <div className="container-luxe relative grid gap-14 py-16 md:py-20 lg:grid-cols-[1.15fr_1.5fr_1fr] lg:gap-12">
          {/* Brand + contact */}
          <div className="max-w-md">
            <Logo inverse className="items-start" />
            <p className="mt-6 text-sm leading-relaxed text-inverse-muted">
              Montres, accessoires et coffrets cadeaux choisis avec soin, livrés en{" "}
              {settings["shipping.delivery_delay"] ?? "24 à 48 heures"} partout au Maroc.
            </p>

            {(wa || phone) && (
              <div className="mt-8 rounded-xl border border-white/12 bg-white/[0.03] p-5 sm:p-6">
                <p className="font-medium">Une question avant de commander&nbsp;?</p>
                <p className="mt-2 text-sm leading-relaxed text-inverse-muted">
                  Taille du bracelet, idée cadeau, disponibilité — écrivez-nous, on vous répond rapidement.
                </p>
                <div className="mt-5 grid gap-2.5">
                  {phone && (
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                      className="flex h-11 items-center justify-center gap-2 rounded-lg border border-white/20 text-sm font-medium transition-colors hover:border-inverse-fg/60 hover:bg-white/5"
                    >
                      <Phone className="size-4" strokeWidth={1.5} aria-hidden="true" />
                      {formatPhone(phone.replace("+212", "0"))}
                    </a>
                  )}
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-inverse transition-opacity hover:opacity-90"
                    >
                      <WhatsAppIcon className="size-4" />
                      Écrire sur WhatsApp
                    </a>
                  )}
                </div>
                {settings["contact.hours"] && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-inverse-muted">
                    <span className="size-1.5 rounded-full bg-inverse-accent" aria-hidden="true" />
                    {settings["contact.hours"]}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:pt-2">
            <Column title="Boutique" links={FOOTER_LINKS.boutique} />
            <Column title="Aide" links={FOOTER_LINKS.aide} />
            <Column title="La maison" links={FOOTER_LINKS.maison} />
          </div>

          {/* Newsletter + socials */}
          <div className="lg:pt-1">
            <h3 className="font-display text-2xl leading-tight">Les nouveautés en avant-première</h3>
            <p className="mt-3 text-sm leading-relaxed text-inverse-muted">
              Nouveaux arrivages, offres de la semaine et idées cadeaux — directement dans votre boîte mail.
            </p>
            <div className="mt-6">
              <NewsletterForm source="footer" inverse />
            </div>

            {socials.length > 0 && (
              <div className="mt-10">
                <h3 className="eyebrow mb-4 text-inverse-muted">Suivez-nous</h3>
                <div className="flex items-center gap-2">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex size-10 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-luxe flex flex-col gap-5 pt-6 pb-24 text-xs text-inverse-muted lg:flex-row lg:items-center lg:justify-between lg:pb-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
            <p>
              © {year} {settings["store.copyright"] ?? settings["store.name"] ?? "Mesbah Watches"}. Tous droits réservés.
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {FOOTER_LINKS.legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-inverse-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {/* Right padding keeps clear of the floating WhatsApp button. */}
          <div className="flex items-center gap-3 lg:pr-16">
            {hasCod && (
              <Link
                href="/livraison-paiement"
                className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-4 py-2 text-accent transition-colors hover:bg-accent/10"
              >
                <Wallet className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                Paiement à la livraison<span className="hidden sm:inline"> — partout au Maroc</span>
              </Link>
            )}
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
