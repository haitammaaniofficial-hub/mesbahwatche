import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { ApiError } from "./errors";
import type {
  Category,
  CheckoutOptions,
  Collection,
  Faq,
  HomePayload,
  Page,
  Paginated,
  Product,
  ProductCard,
  PublicSettings,
} from "@/lib/types";

/*
 * Server-side, cached reads of public catalogue data. Every function is
 * tagged so admin mutations can revalidate the storefront (see
 * app/api/proxy). Personalised data never goes through here.
 */

const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}/api/v1${path}`, { headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw await ApiError.fromResponse(res);
  return (await res.json()) as T;
}

async function getOrThrow<T>(path: string): Promise<T> {
  const data = await get<T>(path);
  if (data === null) throw new ApiError("Ressource introuvable", 404);
  return data;
}

export async function getSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return (await getOrThrow<{ data: PublicSettings }>("/settings")).data;
}

export async function getHome(): Promise<HomePayload> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", "content");
  return getOrThrow<HomePayload>("/home");
}

export type ProductQuery = Partial<
  Record<
    | "q"
    | "sort"
    | "gender"
    | "type"
    | "category"
    | "collection"
    | "min_price"
    | "max_price"
    | "on_sale"
    | "in_stock"
    | "page"
    | "per_page",
    string
  >
>;

export async function getProducts(query: ProductQuery): Promise<Paginated<ProductCard>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const params = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== "") as [string, string][],
  );
  params.sort();
  return getOrThrow<Paginated<ProductCard>>(`/products?${params}`);
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `product:${slug}`);
  return get<Product>(`/products/${encodeURIComponent(slug)}`);
}

export async function getRelatedProducts(slug: string): Promise<ProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return (await get<ProductCard[]>(`/products/${encodeURIComponent(slug)}/related`)) ?? [];
}

export async function getComplementaryProducts(slug: string): Promise<ProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return (await get<ProductCard[]>(`/products/${encodeURIComponent(slug)}/complementary`)) ?? [];
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return getOrThrow<Category[]>("/categories");
}

export async function getCategory(slug: string): Promise<(Category & { parent?: Category }) | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return get<Category>(`/categories/${encodeURIComponent(slug)}`);
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return getOrThrow<Collection[]>("/collections");
}

export async function getCollection(
  slug: string,
  page = 1,
): Promise<{ data: Collection; products: ProductCard[]; meta: Paginated<ProductCard>["meta"] } | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return get(`/collections/${encodeURIComponent(slug)}${page > 1 ? `?page=${page}` : ""}`);
}

export async function getPage(slug: string): Promise<Page | null> {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return get<Page>(`/pages/${encodeURIComponent(slug)}`);
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return (await get<Faq[]>("/faqs")) ?? [];
}

export async function getCheckoutOptions(): Promise<CheckoutOptions> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return getOrThrow<CheckoutOptions>("/checkout/options");
}

export async function getBrands(): Promise<{ id: number; name: string; slug: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return (await get<{ id: number; name: string; slug: string }[]>("/brands")) ?? [];
}
