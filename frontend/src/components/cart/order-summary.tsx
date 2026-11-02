import type { ReactNode } from "react";
import { formatMoney } from "@/lib/format";
import type { Totals } from "@/lib/types";

export function SummaryRow({ label, value, strong, accent }: { label: ReactNode; value: ReactNode; strong?: boolean; accent?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "text-base font-medium" : "text-sm"} ${accent ? "text-accent-strong" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

export function TotalsList({ totals, couponCode, shippingKnown = true }: { totals: Totals; couponCode?: string | null; shippingKnown?: boolean }) {
  return (
    <dl className="space-y-3">
      <SummaryRow label="Sous-total" value={formatMoney(totals.subtotal)} />
      {totals.offer_discount > 0 && <SummaryRow label="Offre 1+1=3 : article offert" value={`−${formatMoney(totals.offer_discount)}`} accent />}
      {totals.discount > 0 && <SummaryRow label={`Réduction${couponCode ? ` (${couponCode})` : ""}`} value={`−${formatMoney(totals.discount)}`} accent />}
      <SummaryRow
        label="Livraison"
        value={!shippingKnown ? "Calculée à l’étape suivante" : totals.shipping_pending ? "Confirmée par téléphone" : totals.shipping === 0 ? "Offerte" : formatMoney(totals.shipping)}
      />
      {totals.tax > 0 && totals.tax_included && <SummaryRow label="Dont TVA" value={formatMoney(totals.tax)} />}
      {totals.tax > 0 && !totals.tax_included && <SummaryRow label="TVA" value={formatMoney(totals.tax)} />}
      <div className="border-t border-border pt-3">
        <SummaryRow label="Total" value={formatMoney(totals.total)} strong />
        {totals.shipping_pending && <p className="mt-1 text-xs text-subtle">Hors frais de livraison, confirmés avec vous avant l’expédition.</p>}
      </div>
    </dl>
  );
}
