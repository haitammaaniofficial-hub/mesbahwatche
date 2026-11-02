"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { registerSchema } from "@/lib/schemas";
import { useCart } from "@/stores/cart";
import { useSession } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";
import { safeRedirect } from "./auth-card";

type Values = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const registerUser = useSession((s) => s.register);
  const reloadCart = useCart((s) => s.load);
  const syncWishlist = useWishlist((s) => s.sync);
  const { register, handleSubmit, formState, setError } = useForm<Values>({ resolver: zodResolver(registerSchema), defaultValues: { marketing_opt_in: false } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser({ ...values, phone: values.phone || null });
      await Promise.all([reloadCart(true), syncWishlist()]);
      toast.success("Votre compte est créé. Bienvenue !");
      router.replace(redirect);
    } catch (error) {
      if (error instanceof ApiError) Object.entries(error.errors).forEach(([k, v]) => setError(k as keyof Values, { message: v[0] }));
      toast.error(errorMessage(error));
    }
  });

  const e = formState.errors;
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Nom complet" required error={e.name?.message}>
        {(a) => <Input {...a} {...register("name")} autoComplete="name" />}
      </Field>
      <Field label="E-mail" required error={e.email?.message}>
        {(a) => <Input {...a} {...register("email")} type="email" autoComplete="email" />}
      </Field>
      <Field label="Téléphone (facultatif)" error={e.phone?.message}>
        {(a) => <Input {...a} {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="06 12 34 56 78" />}
      </Field>
      <Field label="Mot de passe" required error={e.password?.message} hint="8 caractères minimum, dont une lettre et un chiffre.">
        {(a) => <Input {...a} {...register("password")} type="password" autoComplete="new-password" />}
      </Field>
      <Field label="Confirmer le mot de passe" required error={e.password_confirmation?.message}>
        {(a) => <Input {...a} {...register("password_confirmation")} type="password" autoComplete="new-password" />}
      </Field>
      <Checkbox label="Je souhaite recevoir les nouveautés et offres par e-mail." {...register("marketing_opt_in")} />
      <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
        Créer mon compte
      </Button>
    </form>
  );
}
