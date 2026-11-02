import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/account/auth-card";
import { RegisterForm } from "@/components/account/register-form";

export const metadata: Metadata = { title: "Créer un compte", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Créer un compte"
      description="Suivez vos commandes, enregistrez vos adresses et vos favoris."
      footer={<>Déjà client ? <Link href="/compte/connexion" className="text-fg underline underline-offset-4">Se connecter</Link></>}
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
