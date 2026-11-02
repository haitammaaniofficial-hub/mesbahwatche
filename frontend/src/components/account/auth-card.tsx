import type { ReactNode } from "react";

export function AuthCard({ title, description, children, footer }: { title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="container-luxe flex justify-center py-16 md:py-24">
      <div className="w-full max-w-md">
        <h1 className="text-center font-display text-4xl">{title}</h1>
        {description && <p className="mt-3 text-center text-sm text-muted">{description}</p>}
        <div className="mt-10 rounded-2xl border border-border bg-surface p-6 md:p-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}

/** Only allows same-site relative redirects (prevents open redirects). */
export function safeRedirect(value: string | null | undefined, fallback = "/compte"): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
