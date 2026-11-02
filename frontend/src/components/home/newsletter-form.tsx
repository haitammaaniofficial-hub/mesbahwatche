"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";

export function NewsletterForm({ source, inverse }: { source: string; inverse?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return <p className={cn("text-sm", inverse ? "text-inverse-fg" : "text-fg")}>Merci ! Vous êtes inscrit(e). ✦</p>;
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await api.post("/newsletter", { email, source });
          setDone(true);
        } catch (err) {
          toast.error(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
      className={cn("flex items-center rounded-xl border p-1", inverse ? "border-white/20" : "border-border bg-surface")}
    >
      <label htmlFor={`nl-${source}`} className="sr-only">
        Adresse e-mail
      </label>
      <input
        id={`nl-${source}`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Votre adresse e-mail"
        className={cn("h-11 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none", inverse ? "text-inverse-fg placeholder:text-inverse-muted" : "placeholder:text-subtle")}
      />
      <button
        type="submit"
        disabled={busy}
        aria-label="S’inscrire à la newsletter"
        className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-50", inverse ? "bg-inverse-fg text-inverse hover:bg-inverse-fg/85" : "bg-fg text-bg hover:bg-fg/85")}
      >
        <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
