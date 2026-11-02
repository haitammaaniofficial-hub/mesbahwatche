import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/account/auth-card";
import { LoginForm } from "@/components/account/login-form";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthCard
      title="Bon retour parmi nous"
      description="Connectez-vous pour suivre vos commandes et retrouver vos favoris."
      footer={<>Pas encore de compte ? <Link href="/compte/inscription" className="text-fg underline underline-offset-4">Créer un compte</Link></>}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
