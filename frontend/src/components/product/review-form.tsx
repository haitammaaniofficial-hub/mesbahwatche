"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { useSession } from "@/stores/session";

const schema = z.object({
  rating: z.number().min(1, "Choisissez une note").max(5),
  author_name: z.string().trim().min(2, "Indiquez votre prénom"),
  city: z.string().trim().max(120).optional(),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10, "Votre avis doit contenir au moins 10 caractères").max(2000),
  order_number: z.string().trim().max(32).optional(),
  phone: z.string().trim().max(32).optional(),
});

type Values = z.infer<typeof schema>;

export function ReviewForm({ slug, onDone }: { slug: string; onDone: () => void }) {
  const user = useSession((s) => s.user);
  const [hover, setHover] = useState(0);
  const { register, handleSubmit, setValue, watch, setError, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0, author_name: user?.name.split(" ")[0] ?? "" },
  });
  const rating = watch("rating");

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await api.post<{ message: string }>(`/products/${slug}/reviews`, values);
      toast.success(res.message);
      onDone();
    } catch (error) {
      if (error instanceof ApiError) {
        Object.entries(error.errors).forEach(([k, v]) => setError(k as keyof Values, { message: v[0] }));
      }
      toast.error(errorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5 p-6" noValidate>
      <fieldset>
        <legend className="mb-2 text-xs font-medium tracking-wide text-muted">Votre note *</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onMouseEnter={() => setHover(n)} onClick={() => setValue("rating", n, { shouldValidate: true })} aria-label={`${n} étoile${n > 1 ? "s" : ""}`} aria-pressed={rating === n}>
              <Star className={cn("size-7", n <= (hover || rating) ? "fill-accent text-accent" : "text-border")} strokeWidth={1.25} />
            </button>
          ))}
        </div>
        {formState.errors.rating && <p className="mt-1 text-xs text-danger">{formState.errors.rating.message}</p>}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" required error={formState.errors.author_name?.message}>
          {(a) => <Input {...a} {...register("author_name")} autoComplete="given-name" />}
        </Field>
        <Field label="Ville" error={formState.errors.city?.message}>
          {(a) => <Input {...a} {...register("city")} autoComplete="address-level2" />}
        </Field>
      </div>
      <Field label="Titre" error={formState.errors.title?.message}>
        {(a) => <Input {...a} {...register("title")} />}
      </Field>
      <Field label="Votre avis" required error={formState.errors.body?.message}>
        {(a) => <Textarea {...a} {...register("body")} rows={4} />}
      </Field>
      {!user && (
        <div className="rounded-xl bg-surface-2 p-4">
          <p className="mb-3 text-xs text-muted">Pour garantir des avis authentiques, indiquez la commande avec laquelle vous avez reçu ce produit.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="N° de commande" error={formState.errors.order_number?.message}>
              {(a) => <Input {...a} {...register("order_number")} placeholder="MW…" />}
            </Field>
            <Field label="Téléphone de la commande" error={formState.errors.phone?.message}>
              {(a) => <Input {...a} {...register("phone")} inputMode="tel" autoComplete="tel" />}
            </Field>
          </div>
        </div>
      )}
      <p className="text-xs text-subtle">Les avis sont publiés après vérification. Nous ne modifions jamais le contenu d’un avis.</p>
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>
        Envoyer mon avis
      </Button>
    </form>
  );
}
