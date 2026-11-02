"use client";

import { Printer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatMoney } from "@/lib/format";
import { useResource } from "@/lib/admin/use-resource";
import type { Order } from "@/lib/types";

interface Invoice {
  order: Order;
  store: { name: string | null; legal_name: string | null; address: string | null; phone: string | null; email: string | null; tax_id: string | null };
}

export default function InvoicePage() {
  const { number } = useParams<{ number: string }>();
  const { data } = useResource<Invoice>(`/admin/orders/${number}/invoice`);
  if (!data) return <Skeleton className="h-[80vh] w-full" />;
  const { order, store } = data;

  return (
    <div>
      <div className="mb-6 flex justify-between print:hidden">
        <Link href={`/admin/commandes/${number}`} className="text-sm hover:underline">← Retour à la commande</Link>
        <Button size="sm" onClick={() => window.print()}><Printer className="size-4" /> Imprimer</Button>
      </div>
      <article className="mx-auto max-w-3xl border border-border bg-white p-10 text-[#0a0a0a] print:max-w-none print:border-0 print:p-0">
        <header className="flex justify-between gap-8 border-b border-[#e3e3e3] pb-8">
          <div>
            <p className="font-display text-3xl tracking-[0.16em]">MESBAH</p>
            <p className="mt-1 text-xs text-[#525252]">{store.legal_name ?? store.name}</p>
            {store.address && <p className="text-xs text-[#525252]">{store.address}</p>}
            {store.phone && <p className="text-xs text-[#525252]">{store.phone}</p>}
            {store.email && <p className="text-xs text-[#525252]">{store.email}</p>}
            {store.tax_id && <p className="text-xs text-[#525252]">ICE : {store.tax_id}</p>}
          </div>
          <div className="text-right">
            <p className="text-2xl font-light">Facture</p>
            <p className="mt-2 text-sm">N° {order.number}</p>
            <p className="text-xs text-[#525252]">Date : {formatDate(order.timestamps.placed_at)}</p>
          </div>
        </header>
        <section className="grid grid-cols-2 gap-8 py-8 text-sm">
          <div>
            <p className="mb-1 text-xs uppercase tracking-wider text-[#7a7a7a]">Facturé à</p>
            <p>{order.customer.name}</p>
            <p>{order.customer.phone}</p>
            {order.customer.email && <p>{order.customer.email}</p>}
          </div>
          <div>
            <p className="mb-1 text-xs uppercase tracking-wider text-[#7a7a7a]">Livré à</p>
            <p>{order.shipping_address.address_line}</p>
            <p>{order.shipping_address.city}</p>
          </div>
        </section>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#e3e3e3] text-left text-xs uppercase tracking-wider text-[#7a7a7a]">
              <th className="py-2 font-normal">Article</th>
              <th className="py-2 font-normal">Réf.</th>
              <th className="py-2 text-right font-normal">Qté</th>
              <th className="py-2 text-right font-normal">P.U.</th>
              <th className="py-2 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((i) => (
              <tr key={i.id} className="border-b border-[#efefef]">
                <td className="py-2">{i.name}{i.variant_name && <span className="text-[#525252]"> — {i.variant_name}</span>}</td>
                <td className="py-2 font-mono text-xs">{i.sku}</td>
                <td className="py-2 text-right">{i.quantity}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(i.unit_price)}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(i.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-6 w-64 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Sous-total</dt><dd className="tabular-nums">{formatMoney(order.totals.subtotal)}</dd></div>
          {order.totals.offer_discount > 0 && <div className="flex justify-between"><dt>Offre 1+1=3</dt><dd className="tabular-nums">−{formatMoney(order.totals.offer_discount)}</dd></div>}
          {order.totals.discount > 0 && <div className="flex justify-between"><dt>Réduction {order.coupon_code}</dt><dd className="tabular-nums">−{formatMoney(order.totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Livraison</dt><dd className="tabular-nums">{order.shipping_fee_pending ? "À confirmer" : formatMoney(order.totals.shipping)}</dd></div>
          {order.totals.tax > 0 && <div className="flex justify-between text-[#525252]"><dt>Dont TVA</dt><dd className="tabular-nums">{formatMoney(order.totals.tax)}</dd></div>}
          <div className="flex justify-between border-t border-[#e3e3e3] pt-2 text-base font-medium"><dt>Total TTC</dt><dd className="tabular-nums">{formatMoney(order.totals.total)}</dd></div>
        </dl>
        <footer className="mt-12 border-t border-[#e3e3e3] pt-4 text-xs text-[#7a7a7a]">
          Paiement : {order.payment_method === "cod" ? "à la livraison" : order.payment_method} · Merci pour votre confiance.
        </footer>
      </article>
    </div>
  );
}
