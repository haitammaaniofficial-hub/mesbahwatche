export type Gender = "men" | "women" | "unisex";
export type ProductType = "simple" | "pack";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export interface Image {
  id: number;
  url: string;
  alt: string | null;
  variant_id: number | null;
  position: number;
}

export interface Variant {
  id: number;
  name: string | null;
  sku: string;
  options: Record<string, string>;
  price: number;
  compare_at_price: number | null;
  in_stock: boolean;
  low_stock: number | null;
  max_quantity: number;
  // admin only
  barcode?: string | null;
  stock?: number;
  cost_price?: number | null;
  raw_compare_at_price?: number | null;
  low_stock_threshold?: number;
  track_inventory?: boolean;
  is_active?: boolean;
}

export interface ProductCard {
  id: number;
  name: string;
  slug: string;
  type: ProductType;
  gender: Gender;
  short_description: string | null;
  brand_name: string | null;
  price: number | null;
  compare_at_price: number | null;
  has_price_range: boolean;
  currency: string;
  image: Image | null;
  hover_image: Image | null;
  rating_avg: number | null;
  reviews_count: number;
  in_stock: boolean;
  /** Remaining units, only set when genuinely low. */
  low_stock: number | null;
  is_new: boolean;
  is_featured: boolean;
  /** Among the top sellers (or, before any sale, a featured piece). */
  is_best_seller: boolean;
  default_variant_id: number | null;
  variants_count: number;
  // admin only
  is_active?: boolean;
  stock_total?: number;
  sales_count?: number;
  sku?: string;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface Product extends ProductCard {
  description: string | null;
  specifications: { label: string; value: string }[];
  options: ProductOption[];
  video_url: string | null;
  images: Image[];
  variants: Variant[];
  brand: { id: number; name: string; slug: string } | null;
  categories: { id: number; name: string; slug: string; parent_id: number | null }[];
  collections: { id: number; name: string; slug: string }[];
  tags: string[];
  pack_items: { quantity: number; product: ProductCard | null }[];
  seo: { title: string | null; description: string | null };
  published_at: string | null;
  // admin only
  brand_id?: number | null;
  category_ids?: number[];
  collection_ids?: number[];
  pack_product_ids?: number[];
}

export interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  position: number;
  is_active: boolean;
  products_count?: number;
  children?: Category[];
  seo: { title: string | null; description: string | null };
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  image: string | null;
  is_featured: boolean;
  is_active: boolean;
  position: number;
  products_count?: number;
  product_ids?: number[];
  seo: { title: string | null; description: string | null };
}

export interface Banner {
  id: number;
  placement: "hero" | "promo" | "story" | "social";
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  cta_url: string | null;
  image: string | null;
  mobile_image: string | null;
  theme: "dark" | "light";
}

export interface Review {
  id: number;
  author_name: string;
  city: string | null;
  rating: number;
  title: string | null;
  body: string;
  is_verified_purchase: boolean;
  admin_reply: string | null;
  created_at: string;
  product?: { id: number; name: string; slug: string } | null;
  status?: "pending" | "approved" | "hidden";
}

export interface ReviewSummary {
  average: number | null;
  count: number;
  distribution: Record<string, number>;
}

export interface Paginated<T> {
  data: T[];
  links?: Record<string, string | null>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number | null;
    to?: number | null;
  };
}

export interface CartLine {
  id: number;
  variant_id: number;
  product_id: number;
  name: string;
  slug: string;
  variant_name: string | null;
  image: string | null;
  unit_price: number;
  compare_at_price: number | null;
  quantity: number;
  max_quantity: number;
  /** Units given free by the 1+1=3 offer; already deducted from line_total. */
  free_quantity: number;
  /** Counts toward the 1+1=3 offer (every available item, packs included). */
  offer_eligible: boolean;
  line_total: number;
  issue: string | null;
}

export interface Totals {
  subtotal: number;
  /** Value of the items given free by the 1+1=3 offer. */
  offer_discount: number;
  discount: number;
  shipping: number;
  shipping_pending: boolean;
  tax: number;
  tax_included: boolean;
  total: number;
  currency: string;
}

export interface Cart {
  token: string | null;
  items: CartLine[];
  item_count: number;
  coupon: { code: string; description: string | null } | null;
  coupon_error: string | null;
  shipping_method: {
    id: number;
    name: string;
    estimated_delivery: string | null;
    free_shipping_threshold: number | null;
  } | null;
  totals: Totals;
  has_issues: boolean;
}

export interface ShippingMethod {
  id: number;
  code: string;
  name: string;
  description: string | null;
  fee: number | null;
  free_shipping_threshold: number | null;
  estimated_delivery: string | null;
  cities: string[];
  is_active?: boolean;
  position?: number;
}

export interface PaymentMethod {
  code: string;
  label: string;
  description: string | null;
}

export interface CheckoutOptions {
  shipping_methods: ShippingMethod[];
  payment_methods: PaymentMethod[];
  cities: string[];
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  product_slug: string | null;
  name: string;
  variant_name: string | null;
  sku: string | null;
  image: string | null;
  unit_price: number;
  quantity: number;
  free_quantity: number;
  line_total: number;
}

export interface Order {
  id?: number;
  number: string;
  status: OrderStatus;
  status_label: string;
  payment_method: string;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  customer: { name: string; phone: string; email: string | null };
  shipping_address: { city: string; address_line: string };
  notes: string | null;
  shipping_method: string | null;
  shipping_fee_pending: boolean;
  carrier: string | null;
  tracking_number: string | null;
  coupon_code: string | null;
  totals: Omit<Totals, "shipping_pending" | "tax_included">;
  items?: OrderItem[];
  items_count?: number;
  history?: { from: string | null; to: OrderStatus; label: string; note: string | null; by: string | null; at: string }[];
  timestamps: Record<string, string | null>;
  // admin only
  user_id?: number | null;
  admin_notes?: string | null;
  cancellation_reason?: string | null;
  attribution?: Record<string, string> | null;
  allowed_transitions?: { value: OrderStatus; label: string }[];
  customer_orders_count?: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "customer" | "staff" | "admin";
  marketing_opt_in: boolean;
  created_at: string;
  is_active?: boolean;
  last_login_at?: string | null;
  orders_count?: number;
  orders_sum_total?: number | null;
}

export interface Address {
  id: number;
  label: string | null;
  full_name: string;
  phone: string;
  city: string;
  address_line: string;
  postal_code: string | null;
  is_default: boolean;
}

export interface Page {
  id: number;
  slug: string;
  title: string;
  body: string;
  seo: { title: string | null; description: string | null };
  is_published: boolean;
  updated_at: string;
}

export interface Faq {
  id: number;
  category: string;
  question: string;
  answer: string;
  position: number;
  is_active: boolean;
}

export type PublicSettings = Partial<{
  "store.name": string;
  "store.tagline": string;
  "store.logo": string | null;
  "store.favicon": string | null;
  "store.copyright": string;
  "contact.whatsapp": string | null;
  "contact.phone": string | null;
  "contact.email": string | null;
  "contact.address": string | null;
  "contact.hours": string | null;
  "social.instagram": string | null;
  "social.tiktok": string | null;
  "social.facebook": string | null;
  "shipping.delivery_delay": string | null;
  "shipping.cities": string[];
  "policy.refunds_accepted": boolean;
  "policy.exchange_window_hours": number;
  "policy.exchange_fee": number;
  "announcement.enabled": boolean;
  "offer.trio_enabled": boolean;
  "announcement.text": string | null;
  "currency.code": string;
  "tax.prices_include_tax": boolean;
}>;

export interface HomePayload {
  hero: Banner[];
  promo: Banner[];
  story: Banner[];
  social: Banner[];
  categories: Category[];
  featured_collection: { collection: Collection; products: ProductCard[] } | null;
  best_sellers: ProductCard[];
  new_arrivals: ProductCard[];
  weekly_deals: ProductCard[];
  packs: ProductCard[];
  reviews: Review[];
  review_stats: { count: number; average: number };
}

export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}
