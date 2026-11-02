"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-accent">Oups</p>
      <h1 className="mt-4 font-display text-4xl md:text-5xl">Un incident est survenu</h1>
      <p className="mt-4 max-w-md text-muted">Merci de réessayer dans un instant. Si le problème persiste, contactez-nous sur WhatsApp.</p>
      <Button className="mt-8" onClick={reset}>Réessayer</Button>
    </main>
  );
}
