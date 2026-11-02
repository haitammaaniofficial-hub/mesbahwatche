"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { safeRedirect } from "@/components/account/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { authRequest } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { loginSchema } from "@/lib/schemas";

function AdminLoginForm() {
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get("redirect"), "/admin");
  const { register, handleSubmit, formState, setError } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        try {
          await authRequest("admin-login", values);
          router.replace(redirect.startsWith("/admin") ? redirect : "/admin");
        } catch (error) {
          if (error instanceof ApiError && error.field("email")) setError("email", { message: error.field("email") });
          else toast.error(errorMessage(error));
        }
      })}
    >
      <Field label="E-mail" required error={formState.errors.email?.message}>{(a) => <Input {...a} {...register("email")} type="email" autoComplete="username" />}</Field>
      <Field label="Mot de passe" required error={formState.errors.password?.message}>{(a) => <Input {...a} {...register("password")} type="password" autoComplete="current-password" />}</Field>
      <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>Se connecter</Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Image src="/logo.avif" alt="Mesbah Watches" width={240} height={143} unoptimized preload className="mx-auto h-24 w-auto" />
        <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Administration</p>
        <div className="mt-10 border border-border bg-surface p-7 shadow-sm">
          <Suspense>
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
