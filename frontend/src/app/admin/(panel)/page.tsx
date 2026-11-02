"use client";

import { AlertTriangle, ArrowUpRight, CalendarDays, ChevronDown, Download, ImageOff, ListOrdered, Receipt, ShoppingBag, Star, Truck, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BarList, ComparisonChart, PeakBars, TickGauge } from "@/components/admin/charts";
import { AdminPageHeader, Card } from "@/components/admin/shell";
import { DeltaPill, StatCard } from "@/components/admin/stat-card";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/format";
import { useResource } from "@/lib/admin/use-resource";
import type { Order } from "@/lib/types";

interface Funnel {
  orders_submitted: number;
  orders_confirmed: number;
  orders_delivered: number;
  orders_cancelled: number;
  submitted_value: number;
  revenue: number;
  average_order_value: number;
  confirmation_rate: number;
  delivery_rate: number;
  cancellation_rate: number;
}

interface SeriesPoint {
  date: string;
  orders: number;
  submitted_value: number;
  delivered: number;
  revenue: number;
}

interface Dashboard {
  period: { days: number; from: string; to: string };
  kpis: Funnel & {
    previous: Funnel;
    pipeline_value: number;
    awaiting_confirmation: number;
    customers_total: number;
    customers_new: number;
    repeat_customers: number;
    products_active: number;
    reviews_pending: number;
  };
  series: SeriesPoint[];
  previous_series?: SeriesPoint[];
  status_breakdown: Record<string, number>;
  top_products: { product_id: number | null; product_name: string; units: number; revenue: number; image?: string | null; rating_avg?: number | null }[];
  top_cities: { city: string; orders: number }[];
  sources: { source: string; orders: number }[];
  latest_orders: Order[];
  inventory: { out_of_stock: number; low_stock: number; items: { id: number; product: string; product_id: number; variant: string | null; sku: string; stock: number }[] };
}

const PERIODS = [
  { days: 7, label: "7 derniers jours" },
  { days: 30, label: "30 derniers jours" },
  { days: 90, label: "90 derniers jours" },
  { days: 365, label: "12 derniers mois" },
];
const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const shortMoney = (v: number) => (v >= 1000 ? `${(v / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}k` : `${Math.round(v)}`);
const compactMoney = (v: number) => (v >= 100000 ? `${(v / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} k MAD` : `${Math.round(v).toLocaleString("fr-FR")} MAD`);
const shortDate = (d: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00`));
const delta = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : null);
const count = (n: number) => n.toLocaleString("fr-FR");

/** Orders summed by weekday, Monday first. */
function byWeekday(series: SeriesPoint[]) {
  const totals = Array<number>(7).fill(0);
  for (const s of series) totals[(new Date(`${s.date}T12:00:00`).getDay() + 6) % 7] += s.orders;
  return WEEKDAYS.map((label, i) => ({ label, value: totals[i] }));
}

function exportCsv(data: Dashboard) {
  const rows = [["date", "commandes", "valeur_soumise", "livrees", "ca_livre"], ...data.series.map((s) => [s.date, s.orders, s.submitted_value, s.delivered, s.revenue])];
  const blob = new Blob([`﻿${rows.map((r) => r.join(";")).join("\n")}`], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `tableau-de-bord_${data.period.from}_${data.period.to}.csv` });
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const { data, loading, error } = useResource<Dashboard>(`/admin/dashboard?days=${days}`);
  const k = data?.kpis;

  return (
    <>
      <AdminPageHeader
        title="Tableau de bord"
        actions={
          <>
            <div className="flex h-10 items-center rounded-xl border border-border bg-surface text-[13px] font-medium">
              <span className="hidden items-center gap-2 border-r border-border px-3 sm:flex">
                <CalendarDays className="size-4 text-subtle" />
                {data ? `${formatDate(data.period.from)} – ${formatDate(data.period.to)}` : "…"}
              </span>
              <label className="relative flex h-full items-center">
                <span className="sr-only">Période</span>
                <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="h-full cursor-pointer appearance-none rounded-xl bg-transparent pl-3 pr-8 outline-none">
                  {PERIODS.map((p) => <option key={p.days} value={p.days}>{p.label}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-subtle" />
              </label>
            </div>
            <Link href="/admin/commandes" className="flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-[13px] font-medium hover:bg-surface-2">
              <ListOrdered className="size-4 text-subtle" /> Commandes
            </Link>
            <button type="button" disabled={!data} onClick={() => data && exportCsv(data)} className="flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-[13px] font-semibold text-white shadow-md shadow-accent/25 hover:bg-accent-strong disabled:opacity-50">
              <Download className="size-4" /> Exporter
            </button>
          </>
        }
      />

      {error && <p className="mb-6 rounded-xl bg-danger/10 p-4 text-sm text-danger">{error}</p>}

      {!data || !k ? (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className={cn("space-y-5 transition-opacity", loading && "opacity-60")}>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={ShoppingBag} label="Commandes" value={count(k.orders_submitted)} delta={delta(k.orders_submitted, k.previous.orders_submitted)} hint={`vs. ${count(k.previous.orders_submitted)} période préc.`} />
            <StatCard icon={Wallet} label="Valeur des commandes" value={compactMoney(k.submitted_value)} delta={delta(k.submitted_value, k.previous.submitted_value)} hint={`vs. ${compactMoney(k.previous.submitted_value)} période préc.`} />
            <StatCard icon={Truck} label="Commandes livrées" value={count(k.orders_delivered)} delta={delta(k.orders_delivered, k.previous.orders_delivered)} hint={`vs. ${count(k.previous.orders_delivered)} période préc.`} />
            <StatCard icon={Receipt} label="Panier moyen" value={compactMoney(k.average_order_value)} delta={delta(k.average_order_value, k.previous.average_order_value)} hint={`vs. ${compactMoney(k.previous.average_order_value)} période préc.`} />
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-5">
              <Card>
                <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
                  <div className="flex flex-col">
                    <h2 className="text-[15px] font-semibold">Chiffre d’affaires livré</h2>
                    <div className="mt-auto pt-6 lg:pb-6">
                      <p className="text-[34px] font-bold leading-none tracking-tight tabular-nums" title={formatMoney(k.revenue)}>{compactMoney(k.revenue)}</p>
                      <p className="mt-3 flex items-center gap-2 text-xs text-subtle">
                        <DeltaPill delta={delta(k.revenue, k.previous.revenue)} /> vs. période préc.
                      </p>
                      <p className="mt-4 text-xs text-muted">
                        En cours : <span className="font-semibold text-fg">{compactMoney(k.pipeline_value)}</span>
                      </p>
                    </div>
                  </div>
                  <ComparisonChart
                    label="Chiffre d’affaires livré par jour, comparé à la période précédente"
                    current={data.series.map((s) => ({ label: s.date, value: s.revenue }))}
                    previous={(data.previous_series ?? []).map((s) => s.revenue)}
                    format={shortMoney}
                    formatLabel={shortDate}
                  />
                </div>

                <div className="mt-5 rounded-2xl border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Clients</h3>
                    <Link href="/admin/clients" className="text-xs font-medium text-accent hover:underline">Tout voir</Link>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { label: "Comptes clients", value: k.customers_total, icon: "bg-chart-1/12 text-chart-1", bar: "from-chart-1/10 to-transparent border-chart-1" },
                      { label: "Nouveaux sur la période", value: k.customers_new, icon: "bg-chart-2/12 text-chart-2", bar: "from-chart-2/10 to-transparent border-chart-2" },
                      { label: "Clients récurrents", value: k.repeat_customers, icon: "bg-chart-3/12 text-chart-3", bar: "from-chart-3/10 to-transparent border-chart-3" },
                    ].map((c) => (
                      <div key={c.label} className={cn("rounded-lg border-b-4 border-l-2 bg-gradient-to-t px-3 pb-3 pt-2", c.bar)}>
                        <p className="text-xl font-semibold tabular-nums">{count(c.value)}</p>
                        <p className="text-xs text-subtle">{c.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card title="Meilleures ventes" actions={<Link href="/admin/produits" className="text-xs font-medium text-accent hover:underline">Tous les produits</Link>}>
                {data.top_products.length ? (
                  <div className="-mx-5 overflow-x-auto md:-mx-6">
                    <table className="w-full min-w-[34rem] text-sm">
                      <thead>
                        <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-subtle">
                          <th className="px-5 pb-3 font-semibold md:pl-6">ID</th>
                          <th className="px-3 pb-3 font-semibold">Produit</th>
                          <th className="px-3 pb-3 text-right font-semibold">Vendus</th>
                          <th className="px-3 pb-3 text-right font-semibold">Chiffre</th>
                          <th className="px-5 pb-3 text-right font-semibold md:pr-6">Note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.top_products.map((p, i) => {
                          const thumb = (
                            <>
                              <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-2">
                                {p.image ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={p.image} alt="" className="size-full object-cover" />
                                ) : (
                                  <ImageOff className="size-4 text-subtle" />
                                )}
                              </span>
                              <span className="max-w-[18rem] truncate font-medium">{p.product_name}</span>
                            </>
                          );
                          return (
                          <tr key={`${p.product_id ?? p.product_name}-${i}`} className="border-t border-border">
                            <td className="px-5 py-3 text-subtle tabular-nums md:pl-6">{p.product_id ? `#${p.product_id}` : "—"}</td>
                            <td className="px-3 py-3">
                              {/* Order lines keep the name when a product is later deleted. */}
                              {p.product_id ? (
                                <Link href={`/admin/produits/${p.product_id}`} className="flex items-center gap-3 hover:text-accent">{thumb}</Link>
                              ) : (
                                <span className="flex items-center gap-3">{thumb}</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-muted">{count(p.units)} vendus</td>
                            <td className="whitespace-nowrap px-3 py-3 text-right">
                              <span className="inline-flex items-center gap-1 font-medium tabular-nums text-success">
                                <ArrowUpRight className="size-3.5" /> {formatMoney(p.revenue)}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-3 text-right text-muted md:pr-6">
                              {p.rating_avg ? (
                                <span className="inline-flex items-center gap-1">
                                  <Star className="size-4 fill-amber-400 text-amber-400" /> ({p.rating_avg.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })})
                                </span>
                              ) : (
                                <span className="text-subtle">—</span>
                              )}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-subtle">Aucune vente sur la période</p>
                )}
              </Card>
            </div>

            <div className="space-y-5">
              <Card title="Jours les plus actifs">
                <PeakBars items={byWeekday(data.series)} format={count} />
              </Card>

              <Card title="Taux de confirmation">
                <div className="relative">
                  <TickGauge value={k.confirmation_rate} label={`Taux de confirmation : ${k.confirmation_rate} %`} />
                  <div className="absolute inset-x-0 bottom-0 text-center">
                    <p className="text-[34px] font-bold leading-none tracking-tight tabular-nums">{k.confirmation_rate.toLocaleString("fr-FR")}%</p>
                    <p className="mt-1.5 text-xs text-subtle">vs. {k.previous.confirmation_rate.toLocaleString("fr-FR")} % période préc.</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs">
                  <p className="rounded-lg bg-surface-2 py-2 text-muted">Livraison <span className="block text-sm font-semibold text-fg">{k.delivery_rate} %</span></p>
                  <p className="rounded-lg bg-surface-2 py-2 text-muted">Annulation <span className="block text-sm font-semibold text-fg">{k.cancellation_rate} %</span></p>
                </div>
                <Link href={k.awaiting_confirmation ? "/admin/commandes?status=pending" : "/admin/commandes"} className="mx-auto mt-4 flex h-9 w-fit items-center rounded-xl border border-border px-4 text-xs font-semibold hover:bg-surface-2">
                  {k.awaiting_confirmation ? `${k.awaiting_confirmation} à confirmer` : "Voir les détails"}
                </Link>
              </Card>

              <Card title="Alertes stock" actions={<Link href="/admin/inventaire?filter=low" className="text-xs font-medium text-accent hover:underline">Gérer</Link>}>
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-danger/8 p-3">
                    <p className="text-xl font-semibold tabular-nums text-danger">{data.inventory.out_of_stock}</p>
                    <p className="text-xs text-muted">en rupture</p>
                  </div>
                  <div className="rounded-xl bg-warning/10 p-3">
                    <p className="text-xl font-semibold tabular-nums text-warning">{data.inventory.low_stock}</p>
                    <p className="text-xs text-muted">stock faible</p>
                  </div>
                </div>
                {data.inventory.items.length ? (
                  <ul className="space-y-2.5 text-sm">
                    {data.inventory.items.slice(0, 5).map((i) => (
                      <li key={i.id} className="flex items-center justify-between gap-3">
                        <Link href={`/admin/produits/${i.product_id}`} className="flex min-w-0 items-center gap-1.5 hover:text-accent">
                          {i.stock <= 0 && <AlertTriangle className="size-3.5 shrink-0 text-danger" aria-label="Rupture" />}
                          <span className="truncate">{i.product}{i.variant && <span className="text-subtle"> · {i.variant}</span>}</span>
                        </Link>
                        <span className={cn("rounded-md px-1.5 text-xs font-semibold tabular-nums", i.stock <= 0 ? "bg-danger/10 text-danger" : "bg-warning/12 text-warning")}>{i.stock}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-sm text-subtle">Aucune alerte</p>
                )}
              </Card>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <Card title="Dernières commandes" actions={<Link href="/admin/commandes" className="text-xs font-medium text-accent hover:underline">Tout voir</Link>}>
              <ul className="-mx-2">
                {data.latest_orders.map((o) => (
                  <li key={o.number}>
                    <Link href={`/admin/commandes/${o.number}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-sm hover:bg-surface-2">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                          {(o.customer.name.match(/\p{L}/u)?.[0] ?? "?").toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="font-medium">{o.number}</span>
                          <span className="block truncate text-xs text-subtle">{o.customer.name} · {o.shipping_address.city} · {formatDate(o.timestamps.placed_at, true)}</span>
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <OrderStatusBadge status={o.status} label={o.status_label} />
                        <span className="w-28 text-right font-medium tabular-nums">{formatMoney(o.totals.total)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
                {!data.latest_orders.length && <li className="py-6 text-center text-sm text-subtle">Aucune commande</li>}
              </ul>
            </Card>
            <div className="space-y-5">
              <Card title="Villes">
                <BarList items={data.top_cities.map((c) => ({ label: c.city, value: c.orders }))} />
              </Card>
              <Card title="Origine des commandes">
                <BarList items={data.sources.map((s) => ({ label: s.source, value: s.orders }))} empty="Aucune source enregistrée" />
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
