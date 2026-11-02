import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/account/auth-card";
import { ForgotPasswordForm } from "@/components/account/password-forms";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthCard title="Mot de passe oublié" description="Indiquez votre e-mail : nous vous enverrons un lien de réinitialisation." footer={<Link href="/compte/connexion" className="underline underline-offset-4">Retour à la connexion</Link>}>
      <ForgotPasswordForm />
    </AuthCard>
  );
}
