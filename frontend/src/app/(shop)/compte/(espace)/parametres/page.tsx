"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { formatPhone } from "@/lib/format";
import { moroccanPhone, resetSchema } from "@/lib/schemas";
import type { User } from "@/lib/types";
import { useSession } from "@/stores/session";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom"),
  email: z.string().trim().email("Adresse e-mail invalide"),
  phone: z.union([z.literal(""), moroccanPhone]).optional(),
  marketing_opt_in: z.boolean().optional(),
});

const passwordSchema = resetSchema.and(z.object({ current_password: z.string().min(1, "Mot de passe actuel requis") }));

export default function SettingsPage() {
  const { user, setUser } = useSession();
  const profile = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: user ? { name: user.name, email: user.email, phone: user.phone ? formatPhone(user.phone) : "", marketing_opt_in: user.marketing_opt_in } : undefined,
  });
  const pwd = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });

  return (
    <div className="space-y-12">
      <section>
        <h1 className="mb-8 font-display text-4xl">Paramètres</h1>
        <form
          noValidate
          className="grid max-w-xl gap-5"
          onSubmit={profile.handleSubmit(async (values) => {
            try {
              const updated = await api.put<User>("/auth/profile", { ...values, phone: values.phone || null });
              setUser(updated);
              toast.success("Profil mis à jour");
            } catch (error) {
              if (error instanceof ApiError) Object.entries(error.errors).forEach(([k, v]) => profile.setError(k as "name", { message: v[0] }));
              toast.error(errorMessage(error));
            }
          })}
        >
          <Field label="Nom complet" required error={profile.formState.errors.name?.message}>{(a) => <Input {...a} {...profile.register("name")} />}</Field>
          <Field label="E-mail" required error={profile.formState.errors.email?.message}>{(a) => <Input {...a} {...profile.register("email")} type="email" />}</Field>
          <Field label="Téléphone" error={profile.formState.errors.phone?.message}>{(a) => <Input {...a} {...profile.register("phone")} type="tel" />}</Field>
          <Checkbox label="Recevoir les nouveautés et offres par e-mail" {...profile.register("marketing_opt_in")} />
          <Button type="submit" className="w-fit" loading={profile.formState.isSubmitting}>Enregistrer</Button>
        </form>
      </section>
      <section className="border-t border-border pt-10">
        <h2 className="mb-6 font-display text-2xl">Mot de passe</h2>
        <form
          noValidate
          className="grid max-w-xl gap-5"
          onSubmit={pwd.handleSubmit(async (values) => {
            try {
              await api.put("/auth/password", values);
              toast.success("Mot de passe mis à jour");
              pwd.reset();
            } catch (error) {
              if (error instanceof ApiError) Object.entries(error.errors).forEach(([k, v]) => pwd.setError(k as "password", { message: v[0] }));
              toast.error(errorMessage(error));
            }
          })}
        >
          <Field label="Mot de passe actuel" required error={pwd.formState.errors.current_password?.message}>{(a) => <Input {...a} {...pwd.register("current_password")} type="password" autoComplete="current-password" />}</Field>
          <Field label="Nouveau mot de passe" required error={pwd.formState.errors.password?.message}>{(a) => <Input {...a} {...pwd.register("password")} type="password" autoComplete="new-password" />}</Field>
          <Field label="Confirmer" required error={pwd.formState.errors.password_confirmation?.message}>{(a) => <Input {...a} {...pwd.register("password_confirmation")} type="password" autoComplete="new-password" />}</Field>
          <Button type="submit" variant="outline" className="w-fit" loading={pwd.formState.isSubmitting}>Changer le mot de passe</Button>
        </form>
      </section>
    </div>
  );
}
