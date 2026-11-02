"use client";

import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface AccordionItem {
  id: string | number;
  title: ReactNode;
  content: ReactNode;
}

export function Accordion({ items, defaultOpen, className }: { items: AccordionItem[]; defaultOpen?: string | number; className?: string }) {
  const [open, setOpen] = useState<string | number | null>(defaultOpen ?? null);
  const base = useId();

  return (
    <div className={cn("divide-y divide-border border-y border-border", className)}>
      {items.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                id={`${base}-h-${item.id}`}
                aria-expanded={expanded}
                aria-controls={`${base}-p-${item.id}`}
                onClick={() => setOpen(expanded ? null : item.id)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-sm font-medium tracking-wide"
              >
                {item.title}
                <Plus className={cn("size-4 shrink-0 transition-transform duration-300", expanded && "rotate-45")} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`${base}-p-${item.id}`}
              role="region"
              aria-labelledby={`${base}-h-${item.id}`}
              className={cn("grid transition-all duration-300 ease-luxe", expanded ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden text-sm leading-relaxed text-muted">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
