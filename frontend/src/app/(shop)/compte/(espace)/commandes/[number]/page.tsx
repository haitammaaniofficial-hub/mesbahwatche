"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TotalsList } from "@/components/cart/order-summary";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const TIMELINE: { status: OrderStatus; label: string; at: string }[] = [
  { status: "pending", label: "Commande passée", at: "placed_at" },
  { status: "confirmed", label: "Confirmée", at: "confirmed_at" },
  { status: "shipped", label: "Expédiée", at: "shipped_at" },
  { status: "delivered", label: "Livrée", at: "delivered_at" },
];

export default function OrderDetailPage() {
  const { number } = useParams<{ number: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get<Order>(`/orders/${encodeURIComponent(number)}`).then(setOrder).catch(() => setFailed(true));
  }, [number]);

  if (failed) return <EmptyState title="Commande introuvable" action={<Link href="/compte/commandes" className="underline">Retour à mes commandes</Link>} />;
  if (!order) return <Skeleton className="h-96 w-full" />;

  const closed = order.status === "cancelled" || order.status === "refunded";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/compte/commandes" className="text-xs text-muted hover:text-fg">← Mes commandes</Link>
          <h1 className="mt-2 font-display text-4xl">{order.number}</h1>
          <p className="text-sm text-muted">Passée le {formatDate(order.timestamps.placed_at, true)}</p>
        </div>
        <OrderStatusBadge status={order.status} label={order.status_label} />
      </div>

      {!closed && (
        <ol className="grid grid-cols-4 gap-2">
          {TIMELINE.map((step) => {
            const done = Boolean(order.timestamps[step.at]);
            return (
              <li key={step.status} className="text-center">
                <span className={cn("mx-auto block h-1 rounded-full", done ? "bg-accent" : "bg-border")} />
                <span className={cn("mt-2 block text-xs", done ? "text-fg" : "text-subtle")}>{step.label}</span>
                {done && <span className="block text-[0.6875rem] text-subtle">{formatDate(order.timestamps[step.at])}</span>}
              </li>
            );
          })}
        </ol>
      )}

      {order.tracking_number && (
        <p className="rounded-xl bg-surface-2 p-4 text-sm">
          Suivi : {order.carrier && `${order.carrier} · `}<strong className="font-medium">{order.tracking_number}</strong>
        </p>
      )}

      <section className="rounded-2xl border border-border p-6">
        <ul className="divide-y divide-border">
          {order.items?.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-4">
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />}
              </span>
              <span className="flex-1 text-sm">
                {item.product_slug ? <Link href={`/produit/${item.product_slug}`} className="hover:underline">{item.name}</Link> : item.name}
                {item.variant_name && <span className="block text-xs text-muted">{item.variant_name}</span>}
                <span className="block text-xs text-muted">{item.quantity} × {formatMoney(item.unit_price)}</span>
              </span>
              <span className="text-sm tabular-nums">{formatMoney(item.line_total)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-border pt-4">
          <TotalsList totals={{ ...order.totals, shipping_pending: order.shipping_fee_pending, tax_included: true }} couponCode={order.coupon_code} />
        </div>
      </section>

      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-surface-2/60 p-5">
          <p className="eyebrow mb-2 text-subtle">Livraison</p>
          {order.customer.name}<br />{order.shipping_address.address_line}<br />{order.shipping_address.city}<br />{order.customer.phone}
        </div>
        <div className="rounded-xl bg-surface-2/60 p-5">
          <p className="eyebrow mb-2 text-subtle">Paiement</p>
          {order.payment_method === "cod" ? "Paiement à la livraison" : order.payment_method}
          <br />
          <span className="text-muted">{order.payment_status === "paid" ? "Payée" : order.payment_status === "refunded" ? "Remboursée" : "À régler"}</span>
        </div>
      </div>
    </div>
  );
}
