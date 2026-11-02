"use client";

import { ArrowLeft, ArrowRight, ExternalLink, Plus, Trash2, Wand2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { useResource } from "@/lib/admin/use-resource";
import type { Category, Collection, Image as ImageType, Paginated, Product, ProductCard, ProductOption } from "@/lib/types";
import { FieldControl } from "./fields";
import { AdminPageHeader, Card } from "./shell";

interface VariantRow {
  id?: number;
  name: string;
  sku: string;
  barcode: string;
  options: Record<string, string>;
  price: number | null;
  compare_at_price: number | null;
  cost_price: number | null;
  stock: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  is_active: boolean;
}

interface FormState {
  name: string;
  slug: string;
  type: "simple" | "pack";
  gender: "men" | "women" | "unisex";
  brand_id: number | null;
  short_description: string;
  description: string;
  video_url: string;
  is_active: boolean;
  is_featured: boolean;
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  category_ids: number[];
  collection_ids: number[];
  tags: string[];
  pack_product_ids: number[];
  specifications: { label: string; value: string }[];
  options: ProductOption[];
  variants: VariantRow[];
}

const emptyVariant = (sku = ""): VariantRow => ({ name: "", sku, barcode: "", options: {}, price: null, compare_at_price: null, cost_price: null, stock: 0, low_stock_threshold: 3, track_inventory: true, is_active: true });

function fromProduct(p?: Product): FormState {
  if (!p) {
    return {
      name: "", slug: "", type: "simple", gender: "unisex", brand_id: null, short_description: "", description: "", video_url: "", is_active: true, is_featured: false,
      published_at: null, seo_title: "", seo_description: "", category_ids: [], collection_ids: [], tags: [], pack_product_ids: [], specifications: [], options: [], variants: [emptyVariant()],
    };
  }
  return {
    name: p.name, slug: p.slug, type: p.type, gender: p.gender, brand_id: p.brand_id ?? null, short_description: p.short_description ?? "", description: p.description ?? "",
    video_url: p.video_url ?? "", is_active: p.is_active ?? true, is_featured: p.is_featured, published_at: p.published_at, seo_title: p.seo.title ?? "", seo_description: p.seo.description ?? "",
    category_ids: p.category_ids ?? [], collection_ids: p.collection_ids ?? [], tags: p.tags, pack_product_ids: p.pack_product_ids ?? [], specifications: p.specifications, options: p.options,
    variants: p.variants.map((v) => ({
      id: v.id, name: v.name ?? "", sku: v.sku, barcode: v.barcode ?? "", options: { ...v.options }, price: v.price, compare_at_price: v.raw_compare_at_price ?? null, cost_price: v.cost_price ?? null,
      stock: v.stock ?? 0, low_stock_threshold: v.low_stock_threshold ?? 3, track_inventory: v.track_inventory ?? true, is_active: v.is_active ?? true,
    })),
  };
}

function Section({ title, children, description }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Card title={title}>
      {description && <p className="-mt-2 mb-4 text-xs text-muted">{description}</p>}
      {children}
    </Card>
  );
}

const num = (v: string) => (v === "" ? null : Number(v));

export function ProductForm({ product, onSaved }: { product?: Product; onSaved?: (p: Product) => void }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => fromProduct(product));
  const [images, setImages] = useState<ImageType[]>(product?.images ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data: categories } = useResource<Paginated<Category>>("/admin/categories?per_page=200");
  const { data: collections } = useResource<Paginated<Collection>>("/admin/collections?per_page=200");
  const { data: brands } = useResource<Paginated<{ id: number; name: string }>>("/admin/brands?per_page=200");
  const { data: products } = useResource<Paginated<ProductCard>>(form.type === "pack" ? "/admin/products?per_page=200&type=simple&sort=name" : null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setVariant = (i: number, patch: Partial<VariantRow>) => setForm((f) => ({ ...f, variants: f.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)) }));
  const err = (k: string) => errors[k];

  function generateVariants() {
    const opts = form.options.filter((o) => o.name && o.values.length);
    if (!opts.length) return toast.error("Ajoutez au moins une option avec des valeurs.");
    let combos: Record<string, string>[] = [{}];
    for (const o of opts) combos = combos.flatMap((c) => o.values.map((v) => ({ ...c, [o.name]: v })));
    const base = form.variants[0];
    const prefix = (form.slug || form.name).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18) || "MW";
    set(
      "variants",
      combos.map((options, i) => {
        const existing = form.variants.find((v) => JSON.stringify(v.options) === JSON.stringify(options));
        return existing ?? { ...emptyVariant(`${prefix}-${i + 1}`), options, name: Object.values(options).join(" / "), price: base?.price ?? null, stock: 0 };
      }),
    );
  }

  async function save() {
    setSaving(true);
    setErrors({});
    const payload = {
      ...form,
      slug: form.slug || null,
      video_url: form.video_url || null,
      published_at: form.published_at || null,
      pack_product_ids: form.type === "pack" ? form.pack_product_ids : [],
      options: form.options.filter((o) => o.name && o.values.length),
      specifications: form.specifications.filter((s) => s.label && s.value),
      variants: form.variants.map((v) => ({ ...v, barcode: v.barcode || null, name: v.name || null, options: Object.keys(v.options).length ? v.options : null })),
    };
    try {
      const saved = product ? await api.put<Product>(`/admin/products/${product.id}`, payload) : await api.post<Product>("/admin/products", payload);
      toast.success("Produit enregistré");
      if (!product) router.replace(`/admin/produits/${saved.id}`);
      else {
        setForm(fromProduct(saved));
        onSaved?.(saved);
      }
    } catch (error) {
      if (error instanceof ApiError) setErrors(Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v[0]])));
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function upload(files: FileList) {
    if (!product) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("images[]", f));
      const added = await api.post<ImageType[]>(`/admin/products/${product.id}/images`, fd);
      setImages((imgs) => [...imgs, ...added]);
      toast.success(`${added.length} image(s) ajoutée(s)`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  }

  async function moveImage(index: number, dir: -1 | 1) {
    if (!product) return;
    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(index + dir, 0, moved);
    setImages(next);
    await api.put(`/admin/products/${product.id}/images/order`, { ids: next.map((i) => i.id) }).catch((e) => toast.error(errorMessage(e)));
  }

  async function deleteImage(img: ImageType) {
    if (!product || !confirm("Supprimer cette image ?")) return;
    await api.delete(`/admin/products/${product.id}/images/${img.id}`).then(() => setImages((imgs) => imgs.filter((i) => i.id !== img.id))).catch((e) => toast.error(errorMessage(e)));
  }

  async function remove() {
    if (!product || !confirm("Supprimer ce produit ? Il ne sera plus visible sur la boutique (l’historique des commandes est conservé).")) return;
    await api.delete(`/admin/products/${product.id}`);
    toast.success("Produit supprimé");
    router.replace("/admin/produits");
  }

  const categoryOptions = (categories?.data ?? []).map((c) => ({ value: c.id, label: c.parent_id ? `— ${c.name}` : c.name }));
  const collectionOptions = (collections?.data ?? []).map((c) => ({ value: c.id, label: c.name }));
  const packOptions = (products?.data ?? []).filter((p) => p.id !== product?.id).map((p) => ({ value: p.id, label: p.name }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <AdminPageHeader
        title={product ? product.name : "Nouveau produit"}
        description={<Link href="/admin/produits" className="hover:underline">← Produits</Link>}
        actions={
          <>
            {product && (
              <Link href={`/produit/${product.slug}`} target="_blank" className="inline-flex h-9 items-center gap-1.5 border border-border px-4 text-xs hover:border-fg">
                Voir <ExternalLink className="size-3" />
              </Link>
            )}
            {product && <Button size="sm" variant="ghost" className="text-danger" onClick={remove}><Trash2 className="size-4" /> Supprimer</Button>}
            <Button size="sm" type="submit" loading={saving}>Enregistrer</Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Section title="Informations">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nom" required error={err("name")} className="sm:col-span-2">{(a) => <Input {...a} value={form.name} onChange={(e) => set("name", e.target.value)} />}</Field>
              <Field label="Slug (URL)" error={err("slug")} hint="Généré depuis le nom si vide.">{(a) => <Input {...a} value={form.slug} onChange={(e) => set("slug", e.target.value)} />}</Field>
              <Field label="Marque" error={err("brand_id")}>
                {(a) => (
                  <Select {...a} value={form.brand_id ?? ""} onChange={(e) => set("brand_id", e.target.value ? Number(e.target.value) : null)}>
                    <option value="">—</option>
                    {brands?.data.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </Select>
                )}
              </Field>
              <Field label="Type" required>
                {(a) => (
                  <Select {...a} value={form.type} onChange={(e) => set("type", e.target.value as FormState["type"])}>
                    <option value="simple">Produit</option>
                    <option value="pack">Pack</option>
                  </Select>
                )}
              </Field>
              <Field label="Pour" required>
                {(a) => (
                  <Select {...a} value={form.gender} onChange={(e) => set("gender", e.target.value as FormState["gender"])}>
                    <option value="men">Homme</option>
                    <option value="women">Femme</option>
                    <option value="unisex">Mixte</option>
                  </Select>
                )}
              </Field>
              <Field label="Accroche courte" error={err("short_description")} className="sm:col-span-2">{(a) => <Textarea {...a} rows={2} value={form.short_description} onChange={(e) => set("short_description", e.target.value)} />}</Field>
              <Field label="Description (Markdown)" error={err("description")} className="sm:col-span-2">{(a) => <Textarea {...a} rows={8} value={form.description} onChange={(e) => set("description", e.target.value)} />}</Field>
              <Field label="Vidéo du produit (URL https : MP4 ou YouTube)" error={err("video_url")} className="sm:col-span-2">{(a) => <Input {...a} value={form.video_url} onChange={(e) => set("video_url", e.target.value)} placeholder="https://…" />}</Field>
            </div>
          </Section>

          <Section title="Images" description={product ? "La première image est l’image principale. Formats JPG, PNG, WebP (5 Mo max., 300 px min.)." : "Enregistrez le produit pour ajouter des images."}>
            {product && (
              <>
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {images.map((img, i) => (
                    <li key={img.id} className="group relative aspect-[4/5] overflow-hidden bg-surface-2">
                      <Image src={img.url} alt={img.alt ?? ""} fill sizes="160px" className="object-cover" />
                      {i === 0 && <span className="absolute left-1.5 top-1.5 bg-fg px-2 py-0.5 text-[0.625rem] text-bg">Principale</span>}
                      <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                        <button type="button" disabled={i === 0} onClick={() => moveImage(i, -1)} className="bg-surface p-1.5 disabled:opacity-30" aria-label="Déplacer à gauche"><ArrowLeft className="size-3" /></button>
                        <button type="button" onClick={() => deleteImage(img)} className="bg-surface p-1.5 text-danger" aria-label="Supprimer l’image"><Trash2 className="size-3" /></button>
                        <button type="button" disabled={i === images.length - 1} onClick={() => moveImage(i, 1)} className="bg-surface p-1.5 disabled:opacity-30" aria-label="Déplacer à droite"><ArrowRight className="size-3" /></button>
                      </div>
                    </li>
                  ))}
                  <li>
                    <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-border text-xs text-muted hover:border-fg">
                      {uploading ? <Spinner /> : <Plus className="size-5" />}
                      Ajouter
                      <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
                    </label>
                  </li>
                </ul>
              </>
            )}
          </Section>

          <Section title="Options & variantes" description="Ex. : Emballage (Boîte simple, Avec coffret), Couleur, Taille. Chaque variante a son SKU, son prix et son stock.">
            <div className="space-y-3">
              {form.options.map((o, i) => (
                <div key={i} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto]">
                  <Input aria-label="Nom de l’option" placeholder="Emballage" value={o.name} onChange={(e) => set("options", form.options.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <Input aria-label="Valeurs" placeholder="Boîte simple, Avec coffret" value={o.values.join(", ")} onChange={(e) => set("options", form.options.map((x, j) => (j === i ? { ...x, values: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } : x)))} />
                  <Button variant="ghost" size="icon" aria-label="Retirer l’option" onClick={() => set("options", form.options.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={form.options.length >= 3} onClick={() => set("options", [...form.options, { name: "", values: [] }])}><Plus className="size-4" /> Option</Button>
                {form.options.length > 0 && <Button size="sm" variant="outline" onClick={generateVariants}><Wand2 className="size-4" /> Générer les variantes</Button>}
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="pb-2 font-normal">Variante</th>
                    <th className="pb-2 font-normal">SKU *</th>
                    <th className="pb-2 font-normal">Code-barres</th>
                    <th className="pb-2 font-normal">Prix *</th>
                    <th className="pb-2 font-normal">Prix barré</th>
                    <th className="pb-2 font-normal">Coût</th>
                    <th className="pb-2 font-normal">Stock</th>
                    <th className="pb-2 font-normal">Actif</th>
                    <th />
                  </tr>
                </thead>
                <tbody className="align-top">
                  {form.variants.map((v, i) => (
                    <tr key={v.id ?? `new-${i}`} className="border-t border-border">
                      <td className="py-2 pr-2"><Input aria-label="Nom de la variante" className="h-10" value={v.name} onChange={(e) => setVariant(i, { name: e.target.value })} placeholder="Par défaut" /></td>
                      <td className="py-2 pr-2">
                        <Input aria-label="SKU" aria-invalid={Boolean(err(`variants.${i}.sku`))} className="h-10 font-mono text-xs" value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} />
                        {err(`variants.${i}.sku`) && <p className="mt-1 text-xs text-danger">{err(`variants.${i}.sku`)}</p>}
                      </td>
                      <td className="py-2 pr-2"><Input aria-label="Code-barres" className="h-10 font-mono text-xs" value={v.barcode} onChange={(e) => setVariant(i, { barcode: e.target.value })} /></td>
                      <td className="py-2 pr-2">
                        <Input aria-label="Prix" type="number" step="0.01" className="h-10 w-24" value={v.price ?? ""} onChange={(e) => setVariant(i, { price: num(e.target.value) })} />
                        {err(`variants.${i}.price`) && <p className="mt-1 text-xs text-danger">{err(`variants.${i}.price`)}</p>}
                      </td>
                      <td className="py-2 pr-2">
                        <Input aria-label="Prix barré" type="number" step="0.01" className="h-10 w-24" value={v.compare_at_price ?? ""} onChange={(e) => setVariant(i, { compare_at_price: num(e.target.value) })} />
                        {err(`variants.${i}.compare_at_price`) && <p className="mt-1 text-xs text-danger">{err(`variants.${i}.compare_at_price`)}</p>}
                      </td>
                      <td className="py-2 pr-2"><Input aria-label="Coût" type="number" step="0.01" className="h-10 w-24" value={v.cost_price ?? ""} onChange={(e) => setVariant(i, { cost_price: num(e.target.value) })} /></td>
                      <td className="py-2 pr-2"><Input aria-label="Stock" type="number" className="h-10 w-20" value={v.stock} onChange={(e) => setVariant(i, { stock: Number(e.target.value || 0) })} /></td>
                      <td className="py-2 pr-2 pt-4"><input type="checkbox" aria-label="Variante active" checked={v.is_active} onChange={(e) => setVariant(i, { is_active: e.target.checked })} className="accent-[var(--accent)]" /></td>
                      <td className="py-2"><Button variant="ghost" size="icon" aria-label="Retirer la variante" disabled={form.variants.length <= 1} onClick={() => set("variants", form.variants.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {err("variants") && <p className="mt-2 text-xs text-danger">{err("variants")}</p>}
              <Button size="sm" variant="outline" className="mt-3" onClick={() => set("variants", [...form.variants, emptyVariant()])}><Plus className="size-4" /> Variante</Button>
              <p className="mt-3 text-xs text-subtle">Le prix barré n’est affiché que s’il est supérieur au prix : utilisez-le uniquement pour une réduction réelle.</p>
            </div>
          </Section>

          <Section title="Caractéristiques">
            <div className="space-y-2">
              {form.specifications.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <Input aria-label="Libellé" placeholder="Mouvement" value={s.label} onChange={(e) => set("specifications", form.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <Input aria-label="Valeur" placeholder="Quartz" value={s.value} onChange={(e) => set("specifications", form.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                  <Button variant="ghost" size="icon" aria-label="Retirer" onClick={() => set("specifications", form.specifications.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => set("specifications", [...form.specifications, { label: "", value: "" }])}><Plus className="size-4" /> Caractéristique</Button>
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publication">
            <div className="space-y-4">
              <Checkbox label="Actif (visible sur la boutique)" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
              <Checkbox label="Mis en avant" checked={form.is_featured} onChange={(e) => set("is_featured", e.target.checked)} />
              <FieldControl def={{ name: "published_at", label: "Date de publication", type: "datetime", hint: "Sert au tri « Nouveautés »." }} values={form as unknown as Record<string, unknown>} setValue={(_, v) => set("published_at", v as string | null)} />
            </div>
          </Section>
          <Section title="Organisation">
            <div className="grid gap-5">
              <FieldControl def={{ name: "category_ids", label: "Catégories", type: "multiselect", options: categoryOptions }} values={form as unknown as Record<string, unknown>} setValue={(_, v) => set("category_ids", v as number[])} error={err("category_ids")} />
              <FieldControl def={{ name: "collection_ids", label: "Collections", type: "multiselect", options: collectionOptions }} values={form as unknown as Record<string, unknown>} setValue={(_, v) => set("collection_ids", v as number[])} />
              <FieldControl def={{ name: "tags", label: "Étiquettes", type: "tags" }} values={form as unknown as Record<string, unknown>} setValue={(_, v) => set("tags", v as string[])} />
              {form.type === "pack" && (
                <FieldControl def={{ name: "pack_product_ids", label: "Contenu du pack", type: "multiselect", options: packOptions, hint: "Les produits réunis dans ce pack." }} values={form as unknown as Record<string, unknown>} setValue={(_, v) => set("pack_product_ids", v as number[])} />
              )}
            </div>
          </Section>
          <Section title="Référencement (SEO)">
            <div className="grid gap-5">
              <Field label="Titre SEO" hint={`${form.seo_title.length}/60`} error={err("seo_title")}>{(a) => <Input {...a} value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} placeholder={form.name} />}</Field>
              <Field label="Description SEO" hint={`${form.seo_description.length}/160`} error={err("seo_description")}>{(a) => <Textarea {...a} rows={3} value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} placeholder={form.short_description} />}</Field>
            </div>
          </Section>
        </div>
      </div>
    </form>
  );
}
