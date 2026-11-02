import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";

export function PageHeader({ eyebrow, title, description, crumbs }: { eyebrow?: string; title: ReactNode; description?: ReactNode; crumbs?: Crumb[] }) {
  return (
    <header className="container-luxe pb-10 pt-8 md:pb-14 md:pt-12">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="mt-8 max-w-2xl md:mt-12">
        {eyebrow && <p className="eyebrow mb-3 text-accent">{eyebrow}</p>}
        <h1 className="font-display text-4xl leading-tight tracking-tight md:text-6xl">{title}</h1>
        {description && <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">{description}</p>}
      </div>
    </header>
  );
}
