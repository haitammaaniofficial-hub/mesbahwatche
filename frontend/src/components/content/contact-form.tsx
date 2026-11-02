"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { CONTACT_SUBJECTS, contactSchema } from "@/lib/schemas";

type Values = z.infer<typeof contactSchema>;

export function ContactForm({ whatsapp }: { whatsapp?: string | null }) {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState, setError } = useForm<Values>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: "" },
  });
  const e = formState.errors;

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <CheckCircle2 className="size-12 text-success" strokeWidth={1.25} />
        <p className="mt-4 font-display text-2xl">Message envoyé</p>
        <p className="mt-2 text-sm text-muted">Merci ! Nous vous rappelons ou vous écrivons sous 24 h.</p>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={handleSubmit(async (values) => {
        try {
          await api.post("/contact", values);
          setSent(true);
        } catch (error) {
          if (error instanceof ApiError) Object.entries(error.errors).forEach(([k, v]) => setError(k as keyof Values, { message: v[0] }));
          toast.error(errorMessage(error));
        }
      })}
    >
      <Field label="Nom complet" required error={e.name?.message}>
        {(a) => <Input {...a} {...register("name")} autoComplete="name" placeholder="Ex : Ahmed El Amrani" />}
      </Field>
      <Field label="Numéro de téléphone" required error={e.phone?.message} hint="C’est sur ce numéro que nous vous répondons.">
        {(a) => <Input {...a} {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="06XXXXXXXX" />}
      </Field>
      <Field label="Sujet" required error={e.subject?.message}>
        {(a) => (
          <Select {...a} {...register("subject")}>
            <option value="" disabled>Choisissez un sujet</option>
            {CONTACT_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Message" required error={e.message?.message}>
        {(a) => <Textarea {...a} {...register("message")} rows={5} placeholder="Décrivez votre demande en quelques lignes…" />}
      </Field>
      {/* Honeypot: hidden from humans, filled by bots. */}
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register("website")} />
      <Button type="submit" variant="accent" className="h-12 w-full" loading={formState.isSubmitting}>Envoyer le message</Button>
      <p className="text-center text-xs text-subtle">
        Nous vous répondons sous 24 h. Pour une réponse immédiate,{" "}
        {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fg">écrivez-nous sur WhatsApp</a> : "écrivez-nous sur WhatsApp"}.
      </p>
    </form>
  );
}
