"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { resetSchema } from "@/lib/schemas";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<{ email: string }>({
    resolver: zodResolver(z.object({ email: z.string().trim().email("Adresse e-mail invalide") })),
  });

  if (sent) return <p className="text-center text-sm text-muted">{sent}</p>;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async ({ email }) => {
        try {
          const res = await api.post<{ message: string }>("/auth/forgot-password", { email });
          setSent(res.message);
        } catch (error) {
          toast.error(errorMessage(error));
        }
      })}
    >
      <Field label="E-mail" required error={formState.errors.email?.message}>
        {(a) => <Input {...a} {...register("email")} type="email" autoComplete="email" />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
        Recevoir le lien
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const email = params.get("email");
  const { register, handleSubmit, formState } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) });

  if (!token || !email) {
    return (
      <p className="text-center text-sm text-muted">
        Lien incomplet. <Link href="/compte/mot-de-passe-oublie" className="underline">Demandez un nouveau lien</Link>.
      </p>
    );
  }

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        try {
          const res = await api.post<{ message: string }>("/auth/reset-password", { ...values, token, email });
          toast.success(res.message);
          router.replace("/compte/connexion");
        } catch (error) {
          toast.error(errorMessage(error));
        }
      })}
    >
      <Field label="Nouveau mot de passe" required error={formState.errors.password?.message}>
        {(a) => <Input {...a} {...register("password")} type="password" autoComplete="new-password" />}
      </Field>
      <Field label="Confirmer" required error={formState.errors.password_confirmation?.message}>
        {(a) => <Input {...a} {...register("password_confirmation")} type="password" autoComplete="new-password" />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
        Enregistrer
      </Button>
    </form>
  );
}
