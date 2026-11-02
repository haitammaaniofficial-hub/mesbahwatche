"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { loginSchema } from "@/lib/schemas";
import { useCart } from "@/stores/cart";
import { useSession } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";
import { safeRedirect } from "./auth-card";
import type { z } from "zod";

export function LoginForm() {
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const login = useSession((s) => s.login);
  const reloadCart = useCart((s) => s.load);
  const syncWishlist = useWishlist((s) => s.sync);
  const { register, handleSubmit, formState, setError } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  // Warm the destination while the visitor types, so the redirect is instant.
  useEffect(() => {
    router.prefetch(redirect);
  }, [router, redirect]);

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const user = await login(email, password);
      toast.success(`Bienvenue ${user.name.split(" ")[0]} !`);
      router.replace(redirect);
      // Cart merge and wishlist sync finish in the background; the stores update when they land.
      void Promise.all([reloadCart(true), syncWishlist()]);
    } catch (error) {
      if (error instanceof ApiError && error.field("email")) setError("email", { message: error.field("email") });
      else toast.error(errorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="E-mail" required error={formState.errors.email?.message}>
        {(a) => <Input {...a} {...register("email")} type="email" autoComplete="email" />}
      </Field>
      <Field label="Mot de passe" required error={formState.errors.password?.message}>
        {(a) => <Input {...a} {...register("password")} type="password" autoComplete="current-password" />}
      </Field>
      <div className="text-right">
        <Link href="/compte/mot-de-passe-oublie" className="text-xs text-muted underline underline-offset-4 hover:text-fg">
          Mot de passe oublié ?
        </Link>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
        Se connecter
      </Button>
    </form>
  );
}
