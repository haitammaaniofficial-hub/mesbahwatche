export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Mesbah Watches";
export const SITE_DESCRIPTION =
  "Montres homme et femme, sacs, portefeuilles, ceintures, lunettes et coffrets cadeaux. Livraison au Maroc en 24 à 48 heures.";

export const MAIN_NAV = [
  { href: "/boutique", label: "Boutique" },
  { href: "/hommes", label: "Hommes" },
  { href: "/femmes", label: "Femmes" },
  { href: "/packs", label: "Packs" },
  { href: "/collections", label: "Collections" },
  { href: "/offres", label: "Offres" },
  { href: "/contact", label: "Contact" },
] as const;

export const FOOTER_LINKS = {
  boutique: [
    { href: "/boutique", label: "Toute la boutique" },
    { href: "/hommes", label: "Hommes" },
    { href: "/femmes", label: "Femmes" },
    { href: "/packs", label: "Packs cadeaux" },
    { href: "/collections", label: "Collections" },
    { href: "/offres", label: "Offres" },
  ],
  aide: [
    { href: "/livraison-paiement", label: "Livraison & paiement" },
    { href: "/retours-echanges", label: "Retours & échanges" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ],
  maison: [
    { href: "/a-propos", label: "À propos" },
    { href: "/compte", label: "Mon compte" },
    { href: "/favoris", label: "Mes favoris" },
  ],
  legal: [
    { href: "/conditions", label: "Conditions générales de vente" },
    { href: "/confidentialite", label: "Politique de confidentialité" },
  ],
} as const;

export const GENDER_LABEL = { men: "Homme", women: "Femme", unisex: "Mixte" } as const;
