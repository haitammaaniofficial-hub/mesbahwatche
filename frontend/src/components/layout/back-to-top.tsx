"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Revenir en haut de la page"
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-accent hover:text-accent"
    >
      <ArrowUp className="size-4" strokeWidth={1.5} />
    </button>
  );
}
