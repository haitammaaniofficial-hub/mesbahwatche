import { z } from "zod";

/** Moroccan numbers: 06…, 07…, 05…, +212…, 00212… (spaces, dots and dashes allowed). */
export const moroccanPhone = z
  .string()
  .trim()
  .refine((v) => /^(?:(?:\+|00)212|0)[5-7]\d{8}$/.test(v.replace(/[\s.\-()]/g, "")), {
    message: "Entrez un numéro marocain valide (ex. 06 12 34 56 78)",
  });

export const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
  customer_phone: moroccanPhone,
  customer_email: z.union([z.literal(""), z.string().trim().email("Adresse e-mail invalide")]).optional(),
  city: z.string().trim().min(2, "Indiquez votre ville").max(120),
  address_line: z.string().trim().min(5, "Indiquez une adresse complète (rue, quartier, n°)").max(500),
  notes: z.string().trim().max(1000).optional(),
  shipping_method_id: z.number({ invalid_type_error: "Choisissez un mode de livraison" }).int().positive("Choisissez un mode de livraison"),
  payment_method: z.string().min(1, "Choisissez un moyen de paiement"),
  remember: z.boolean().optional(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Entrez votre mot de passe"),
});

const password = z
  .string()
  .min(8, "8 caractères minimum")
  .regex(/[A-Za-z]/, "Au moins une lettre")
  .regex(/\d/, "Au moins un chiffre");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Indiquez votre nom").max(120),
    email: z.string().trim().email("Adresse e-mail invalide"),
    phone: z.union([z.literal(""), moroccanPhone]).optional(),
    password,
    password_confirmation: z.string(),
    marketing_opt_in: z.boolean().optional(),
  })
  .refine((d) => d.password === d.password_confirmation, { message: "Les mots de passe ne correspondent pas", path: ["password_confirmation"] });

export const resetSchema = z
  .object({ password, password_confirmation: z.string() })
  .refine((d) => d.password === d.password_confirmation, { message: "Les mots de passe ne correspondent pas", path: ["password_confirmation"] });

export const addressSchema = z.object({
  label: z.string().trim().max(60).optional(),
  full_name: z.string().trim().min(2, "Indiquez le nom complet").max(120),
  phone: moroccanPhone,
  city: z.string().trim().min(2, "Indiquez la ville").max(120),
  address_line: z.string().trim().min(5, "Adresse trop courte").max(500),
  is_default: z.boolean().optional(),
});

export const CONTACT_SUBJECTS = [
  "Conseil sur un produit",
  "Commande en cours",
  "Livraison",
  "Retour ou échange",
  "Autre demande",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
  phone: moroccanPhone,
  subject: z.string().min(1, "Choisissez un sujet"),
  message: z.string().trim().min(10, "Votre message est un peu court").max(3000),
  website: z.string().max(0).optional(),
});
