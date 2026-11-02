"use client";

import { ArrowRight, CircleHelp, Plus } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { A11y, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import "swiper/css/free-mode";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/format";
import type { Faq } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";
import { ShowcaseHeading } from "./showcase-heading";

/**
 * Home "Questions fréquentes": the admin FAQ grouped by category, one category shown
 * at a time (side list on desktop, scrollable chips on mobile), then a WhatsApp card
 * for anything the list doesn't answer.
 */
export function HomeFaq({ faqs, whatsapp, hours }: { faqs: Faq[]; whatsapp?: string | null; hours?: string | null }) {
  const groups = Object.entries(
    faqs.reduce<Record<string, Faq[]>>((acc, f) => {
      (acc[f.category] ??= []).push(f);
      return acc;
    }, {}),
  );
  const [category, setCategory] = useState(groups[0]?.[0]);
  const items = groups.find(([c]) => c === category)?.[1] ?? [];
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);
  const base = useId();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const hydrated = useHydrated();
  const chat = whatsappLink(whatsapp, "Bonjour, j’ai une question avant de commander.");

  if (!groups.length) return null;

  function pick(c: string) {
    setCategory(c);
    setOpen(groups.find(([g]) => g === c)?.[1][0]?.id ?? null);
    // Bring the chosen chip into view on the mobile carousel.
    swiper?.slideTo(groups.findIndex(([g]) => g === c));
  }

  function chip(c: string, count: number) {
    const active = c === category;
    return (
      <button
        type="button"
        onClick={() => pick(c)}
        aria-pressed={active}
        className={cn(
          "relative flex w-full items-center justify-between gap-4 rounded-full border px-4 py-2.5 text-left text-sm whitespace-nowrap transition-colors lg:rounded-xl lg:border-0 lg:px-5 lg:py-4 lg:text-[0.95rem]",
          active ? "border-fg bg-surface-2 font-medium text-fg" : "border-border text-muted hover:text-fg",
        )}
      >
        {active && <span aria-hidden="true" className="absolute top-1/2 left-2 hidden h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent lg:block" />}
        {c}
        <span className={cn("text-xs tabular-nums", active ? "text-fg" : "text-muted")}>{count}</span>
      </button>
    );
  }

  return (
    <section className="relative isolate overflow-hidden py-14 md:py-20" aria-labelledby="home-faq-title">
      <div className="container-luxe">
        <ShowcaseHeading
          id="home-faq-title"
          watermark="FAQ"
          eyebrow="Aide & FAQ"
          title={
            <>
              Questions <em className="font-medium text-accent italic">fréquentes</em>
            </>
          }
          description="Tout ce qu’on nous demande avant de commander — le paiement à la livraison, les délais, les échanges et les coffrets."
        />

        <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Rubriques de la FAQ" className="min-w-0">
            {/* Mobile: a free-scrolling Swiper row of chips (client-only, like the reels;
                the same row stands in until hydration). */}
            {hydrated ? (
              <Swiper
                modules={[FreeMode, A11y]}
                freeMode
                slidesPerView="auto"
                spaceBetween={8}
                onSwiper={setSwiper}
                className="lg:hidden!"
              >
                {groups.map(([c, list]) => (
                  <SwiperSlide key={c} className="w-auto!">
                    {chip(c, list.length)}
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="flex gap-2 overflow-hidden lg:hidden">
                {groups.map(([c, list]) => (
                  <div key={c} className="shrink-0">
                    {chip(c, list.length)}
                  </div>
                ))}
              </div>
            )}
            {/* Desktop: a vertical list. */}
            <ul className="hidden space-y-1 lg:block">
              {groups.map(([c, list]) => (
                <li key={c}>{chip(c, list.length)}</li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <div className="divide-y divide-border border-y border-border">
              {items.map((f) => {
                const expanded = open === f.id;
                return (
                  <div key={f.id}>
                    <h3>
                      <button
                        type="button"
                        id={`${base}-h-${f.id}`}
                        aria-expanded={expanded}
                        aria-controls={`${base}-p-${f.id}`}
                        onClick={() => setOpen(expanded ? null : f.id)}
                        className={cn("flex w-full items-center justify-between gap-6 py-5 text-left text-base md:py-6 md:text-lg", expanded ? "font-medium text-fg" : "text-fg/85")}
                      >
                        {/* Keep French "?" / "»" glued to the word before (no orphan on its own line). */}
                        <span>{f.question.replace(/ ([?!:;»])/g, " $1")}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-300 md:size-10",
                            expanded ? "border-accent bg-accent text-white" : "border-border",
                          )}
                        >
                          <Plus className={cn("size-4 transition-transform duration-300", expanded && "rotate-45")} />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`${base}-p-${f.id}`}
                      role="region"
                      aria-labelledby={`${base}-h-${f.id}`}
                      className={cn("grid transition-all duration-300 ease-luxe", expanded ? "grid-rows-[1fr] pb-6" : "grid-rows-[0fr]")}
                    >
                      <p className="overflow-hidden pr-12 text-sm leading-relaxed text-muted md:text-base">{f.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-col gap-5 rounded-2xl border border-border bg-surface-2 p-5 sm:p-7 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4 md:items-center">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-bg text-accent shadow-sm">
                  <CircleHelp className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">Vous n’avez pas trouvé votre réponse ?</p>
                  <p className="mt-1 text-sm text-muted">
                    Écrivez-nous sur WhatsApp : on répond en quelques minutes{hours ? `, ${hours}` : ""}.
                  </p>
                </div>
              </div>
              {chat ? (
                <a
                  href={chat}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-inverse px-6 text-sm font-medium text-inverse-fg transition-transform hover:-translate-y-0.5"
                >
                  <WhatsAppIcon className="size-4 text-[#25d366]" />
                  Écrire sur WhatsApp
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/faq"
                  className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-inverse px-6 text-sm font-medium text-inverse-fg"
                >
                  Voir toute la FAQ
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
