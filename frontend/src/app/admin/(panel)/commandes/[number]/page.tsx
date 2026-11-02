"use client";

import { Phone, Printer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { AdminPageHeader, Card } from "@/components/admin/shell";
import { TotalsList } from "@/components/cart/order-summary";
import { WhatsAppColorIcon } from "@/components/layout/social-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { formatDate, formatMoney, whatsappLink } from "@/lib/format";
import { useResource } from "@/lib/admin/use-resource";
import type { Order, OrderStatus } from "@/lib/types";

export default function OrderAdminPage() {
  const { number } = useParams<{ number: string }>();
  const { data: order, setData, error } = useResource<Order>(`/admin/orders/${number}`);
  const [note, setNote] = useState("");
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<string | null>(null);

  if (error) return <p className="text-danger">{error}</p>;
  if (!order) return <Skeleton className="h-[70vh] w-full" />;

  async function transition(status: OrderStatus, label: string) {
    if (["cancelled", "refunded"].includes(status) && !confirm(`Confirmer : ${label} ? ${status === "cancelled" ? "Le stock sera réintégré." : ""}`)) return;
    setBusy(status);
    try {
      const updated = await api.post<Order>(`/admin/orders/${number}/status`, { status, note: note || null, carrier: carrier || null, tracking_number: tracking || null });
      setData(updated);
      setNote("");
      toast.success(`Commande : ${updated.status_label}`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function saveNotes() {
    try {
      const updated = await api.patch<Order>(`/admin/orders/${number}`, { admin_notes: adminNotes });
      setData(updated);
      setAdminNotes(null);
      toast.success("Note enregistrée");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  const wa = whatsappLink(order.customer.phone.replace(/^0/, "+212"), `Bonjour ${order.customer.name}, nous vous contactons au sujet de votre commande ${order.number} chez Mesbah Watches.`);
  const needsTracking = order.allowed_transitions?.some((t) => t.value === "shipped");

  return (
    <>
      <AdminPageHeader
        title={`Commande ${order.number}`}
        description={<><Link href="/admin/commandes" className="hover:underline">← Commandes</Link> · passée le {formatDate(order.timestamps.placed_at, true)}</>}
        actions={
          <>
            <OrderStatusBadge status={order.status} label={order.status_label} />
            <Link href={`/admin/commandes/${order.number}/facture`} className="inline-flex h-9 items-center gap-2 border border-border bg-surface px-4 text-xs hover:border-fg">
              <Printer className="size-3.5" /> Facture
            </Link>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Articles">
            <ul className="divide-y divide-border">
              {order.items?.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <span className="relative size-14 shrink-0 overflow-hidden bg-surface-2">{item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />}</span>
                  <span className="flex-1 text-sm">
                    {item.name}
                    <span className="block text-xs text-muted">{[item.variant_name, item.sku].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-sm text-muted tabular-nums">{item.quantity} × {formatMoney(item.unit_price)}</span>
                  <span className="w-28 text-right text-sm tabular-nums">{formatMoney(item.line_total)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-border pt-4">
              <TotalsList totals={{ ...order.totals, shipping_pending: order.shipping_fee_pending, tax_included: true }} couponCode={order.coupon_code} />
            </div>
          </Card>

          <Card title="Traitement">
            {order.allowed_transitions && order.allowed_transitions.length > 0 ? (
              <div className="space-y-4">
                {needsTracking && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Transporteur">{(a) => <Input {...a} value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder={order.carrier ?? ""} />}</Field>
                    <Field label="N° de suivi">{(a) => <Input {...a} value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder={order.tracking_number ?? ""} />}</Field>
                  </div>
                )}
                <Field label="Note (visible dans l’historique)">{(a) => <Input {...a} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : confirmée par téléphone, client injoignable…" />}</Field>
                <div className="flex flex-wrap gap-2">
                  {order.allowed_transitions.map((t) => (
                    <Button key={t.value} size="sm" variant={["cancelled", "refunded"].includes(t.value) ? "outline" : "primary"} className={["cancelled", "refunded"].includes(t.value) ? "text-danger" : undefined} loading={busy === t.value} onClick={() => transition(t.value, t.label)}>
                      {t.value === "cancelled" ? "Annuler" : t.value === "refunded" ? "Rembourser" : `Passer à « ${t.label} »`}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">Cette commande est clôturée.</p>
            )}
          </Card>

          <Card title="Historique">
            <ol className="space-y-4 border-l border-border pl-5">
              {order.history?.map((h, i) => (
                <li key={i} className="relative text-sm">
                  <span className="absolute -left-[1.6rem] top-1.5 size-2.5 bg-accent" />
                  <p><span className="font-medium">{h.label}</span> <span className="text-xs text-muted">· {formatDate(h.at, true)}{h.by && ` · ${h.by}`}</span></p>
                  {h.note && <p className="text-muted">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Client">
            <p className="font-medium">{order.customer.name}</p>
            <p className="text-sm text-muted">{order.customer.phone}</p>
            {order.customer.email && <p className="text-sm text-muted">{order.customer.email}</p>}
            {(order.customer_orders_count ?? 0) > 1 && <Badge tone="accent" className="mt-2">{order.customer_orders_count} commandes avec ce numéro</Badge>}
            <div className="mt-4 flex gap-2">
              <a href={`tel:${order.customer.phone}`} className="inline-flex h-9 flex-1 items-center justify-center gap-2 border border-border text-xs hover:border-fg"><Phone className="size-3.5" /> Appeler</a>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 flex-1 items-center justify-center gap-2 border border-border text-xs hover:border-fg"><WhatsAppColorIcon className="size-3.5" /> WhatsApp</a>}
            </div>
            {order.user_id && <Link href={`/admin/clients/${order.user_id}`} className="mt-3 block text-xs underline">Voir la fiche client</Link>}
          </Card>
          <Card title="Livraison">
            <p className="text-sm">{order.shipping_address.address_line}<br />{order.shipping_address.city}</p>
            <p className="mt-2 text-xs text-muted">{order.shipping_method}{order.shipping_fee_pending && " · frais à confirmer"}</p>
            {order.tracking_number && <p className="mt-2 text-xs">Suivi : {order.carrier} {order.tracking_number}</p>}
            {order.notes && <p className="mt-3 bg-surface-2 p-3 text-xs">« {order.notes} »</p>}
          </Card>
          <Card title="Paiement">
            <p className="text-sm">{order.payment_method === "cod" ? "Paiement à la livraison" : order.payment_method}</p>
            <Badge tone={order.payment_status === "paid" ? "success" : order.payment_status === "refunded" ? "outline" : "warning"} className="mt-2">
              {{ pending: "En attente", paid: "Payée", failed: "Échec", refunded: "Remboursée" }[order.payment_status]}
            </Badge>
          </Card>
          {order.attribution && (
            <Card title="Origine">
              <dl className="space-y-1 text-xs">
                {Object.entries(order.attribution).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="truncate">{v}</dd></div>
                ))}
              </dl>
            </Card>
          )}
          <Card title="Note interne">
            <Textarea rows={3} aria-label="Note interne" value={adminNotes ?? order.admin_notes ?? ""} onChange={(e) => setAdminNotes(e.target.value)} />
            {adminNotes !== null && <Button size="sm" className="mt-2" onClick={saveNotes}>Enregistrer</Button>}
          </Card>
        </div>
      </div>
    </>
  );
}
