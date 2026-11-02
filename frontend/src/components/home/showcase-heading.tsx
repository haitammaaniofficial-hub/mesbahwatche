import type { CSSProperties, ReactNode } from "react";

/**
 * Centred home-section heading: outlined watermark word behind, pill eyebrow, display title and lead.
 * Its section needs `relative isolate overflow-hidden` so the watermark stays behind and clipped.
 */
export function ShowcaseHeading({
  watermark,
  eyebrow,
  title,
  description,
  id,
}: {
  watermark: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
}) {
  return (
    <>
      {/* Outlined watermark word behind the heading, shrunk to fit the section width (~0.72em per capital). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-4 -z-10 select-none [container-type:inline-size] md:top-6">
        <span
          style={{ "--watermark-fit": `calc(94cqw / ${(watermark.length * 0.72).toFixed(2)})` } as CSSProperties}
          className="block text-center font-display text-[length:min(5.5rem,var(--watermark-fit))] leading-none whitespace-nowrap text-transparent uppercase opacity-30 [-webkit-text-stroke:1px_var(--accent)] md:text-[length:min(11rem,var(--watermark-fit))]"
        >
          {watermark}
        </span>
      </div>
      <div className="mb-10 flex flex-col items-center text-center md:mb-14">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-accent/25 bg-accent-soft/80 px-5 py-2 text-xs font-semibold tracking-[0.18em] text-accent-strong uppercase">
          <span aria-hidden="true" className="size-2 rounded-full bg-accent-strong ring-4 ring-accent/15" />
          {eyebrow}
        </p>
        <h2 id={id} className="mt-5 font-display text-5xl leading-tight font-semibold tracking-tight md:text-6xl">
          {title}
        </h2>
        {description && <p className="mt-3 max-w-2xl text-base text-balance leading-relaxed text-muted md:text-lg">{description}</p>}
      </div>
    </>
  );
}
