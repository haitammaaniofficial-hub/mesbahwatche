# Mesbah Watches — REST API (v1)

Base URL: `{APP_URL}/api/v1` · JSON only (`Accept: application/json`) · French error messages.

The storefront never calls this API directly from the browser: it goes through the Next.js
same-origin proxy (`/api/proxy/v1/...`), which attaches the Sanctum token and cart token
from httpOnly cookies. Server components read public catalogue data directly (cached).

## Conventions

| Topic | Rule |
|---|---|
| Auth | `Authorization: Bearer <sanctum token>`. Customer tokens carry the `customer` ability, back-office tokens the `admin` ability. |
| Guest cart | Send `X-Cart-Token: <uuid>`; every cart response returns the current token in the same header. |
| Validation errors | `422` → `{ "message": "...", "errors": { "field": ["..."] } }` |
| Business-rule errors | `422` / `409` → `{ "message": "..." }` (e.g. stock changed, coupon expired) |
| Pagination | `?page=`, `?per_page=` → `{ data: [], links: {}, meta: { current_page, last_page, per_page, total } }` |
| Money | Decimal numbers in MAD, computed server-side. Client-sent prices are ignored. |
| Rate limits | `auth` 5/min per e-mail+IP · `checkout` 6/min & 30/h · `coupon` 10/min · `forms` 5/min · global 180/min |

## Storefront

### Catalogue
| Method | Endpoint | Description |
|---|---|---|
| GET | `/home` | Aggregated home payload: hero/promo/social banners, categories (with cover), featured collection, best sellers, new arrivals, packs, approved reviews + stats |
| GET | `/settings` | Public store settings (contact, social links, delivery delay, exchange policy, announcement) |
| GET | `/products` | Listing. Filters: `q`, `gender` (`men`/`women`/`unisex`), `type` (`simple`/`pack`), `category` (slug, includes sub-categories), `collection`, `brand`, `min_price`, `max_price`, `on_sale=1`, `in_stock=1`. Sort: `featured`, `newest`, `price_asc`, `price_desc`, `best_selling`, `rating`, `name`. |
| GET | `/products/by-ids?ids=1,2,3` | Product cards by id (favourites) |
| GET | `/products/{slug}` | Product detail: images, active variants (price, `compare_at_price` only when a real reduction exists, stock state, `low_stock` only when genuinely low), options, specs, pack contents, SEO |
| GET | `/products/{slug}/related` | Same categories / gender |
| GET | `/products/{slug}/complementary` | Packs that pair with the product (AOV) |
| GET | `/products/{slug}/reviews` | Approved reviews + `summary { average, count, distribution }` |
| POST | `/products/{slug}/reviews` | Submit a review → always `pending`. Requires a delivered order containing the product (account, or `order_number` + `phone`) unless disabled in settings. |
| GET | `/search/suggest?q=` | Autocomplete (6 products) |
| GET | `/categories` · `/categories/{slug}` | Category tree / detail |
| GET | `/collections` · `/collections/{slug}` | Collections / collection + products |
| GET | `/brands` | Active brands |

### Content
| Method | Endpoint | Description |
|---|---|---|
| GET | `/pages/{slug}` | CMS page (Markdown body) |
| GET | `/faqs` | Active FAQ entries |
| POST | `/newsletter` | `{ email, source? }` |
| POST | `/contact` | `{ name, phone?, email?, subject?, message }` (phone or e-mail required; honeypot `website`) |

### Cart
| Method | Endpoint | Body |
|---|---|---|
| GET | `/cart?shipping_method_id=` | — returns items, issues, coupon, totals (re-priced with the chosen delivery method) |
| POST | `/cart/items` | `{ variant_id, quantity }` |
| PATCH | `/cart/items/{id}` | `{ quantity }` (0 removes) |
| DELETE | `/cart/items/{id}` | — |
| POST | `/cart/coupon` | `{ code }` |
| DELETE | `/cart/coupon` | — |

Guest carts are merged into the account cart on the first authenticated request.

### Checkout & orders
| Method | Endpoint | Description |
|---|---|---|
| GET | `/checkout/options` | Active shipping methods (fee `null` = confirmed by phone), enabled payment methods, city suggestions |
| POST | `/checkout` | `{ customer_name, customer_phone, customer_email?, city, address_line, notes?, shipping_method_id, payment_method, attribution? }` → `201 { data: Order, access_token, redirect_url }`. Atomic: locks variants, re-checks stock, recomputes totals, enforces coupon limits, decrements stock. |
| GET | `/orders/{number}?t={access_token}` | Order for its owner or for a guest holding the access token (confirmation page) |

### Authentication & account
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | `{ name, email, phone?, password, password_confirmation, marketing_opt_in? }` → `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| POST | `/auth/forgot-password` | Always 200 (no account enumeration); e-mail links to `{FRONTEND_URL}/compte/reinitialiser` |
| POST | `/auth/reset-password` | `{ token, email, password, password_confirmation }` (revokes all tokens) |
| POST | `/auth/logout` | 🔒 revoke current token |
| GET | `/auth/me` | 🔒 current user |
| PUT | `/auth/profile` | 🔒 `{ name, email, phone?, marketing_opt_in? }` |
| PUT | `/auth/password` | 🔒 `{ current_password, password, password_confirmation }` |
| GET | `/account/orders` | 🔒 order history |
| GET/POST | `/account/addresses` | 🔒 list / create |
| PUT/DELETE | `/account/addresses/{id}` | 🔒 update / delete (scoped to the user) |
| GET/POST | `/account/wishlist` | 🔒 list / add `{ product_ids: [] }` |
| DELETE | `/account/wishlist/{productId}` | 🔒 remove |

## Back-office (`/admin`, admin-scoped token, role `admin` or `staff`)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/admin/auth/login` | Issues an `admin` token to staff/admin users only |
| GET | `/admin/dashboard?days=7|30|90|365` | KPIs (submitted / confirmed / delivered / cancelled orders, realised revenue, AOV, rates, pipeline, repeat customers), daily series, sources (UTM), cities, top products, inventory alerts, latest orders, previous-period comparison |
| CRUD | `/admin/products` | Filters as storefront + `status`, `stock=low`. Body includes `variants[]` (sku, barcode, price, compare_at_price, cost_price, stock, options…), `category_ids`, `collection_ids`, `tags`, `pack_product_ids`, `specifications`, `options`, SEO. Delete = soft delete. |
| POST | `/admin/products/{id}/images` | multipart `images[]` (jpg/png/webp, ≤ 5 MB, 300–6000 px), stored under random names |
| PUT | `/admin/products/{id}/images/order` | `{ ids: [] }` |
| PATCH/DELETE | `/admin/products/{id}/images/{imageId}` | alt / variant link · delete |
| GET/PATCH | `/admin/inventory` · `/admin/inventory/{variantId}` | `filter=low|out`, `q`; `{ stock }` or `{ adjust }` |
| CRUD | `/admin/categories` · `/admin/brands` · `/admin/collections` (`product_ids`) · `/admin/coupons` · `/admin/banners` · `/admin/pages` · `/admin/faqs` · `/admin/shipping-methods` | Standard resource endpoints with `?q=` search |
| GET | `/admin/orders` | `status` (comma list), `q`, `from`, `to`, `payment_method` + `status_counts` |
| GET | `/admin/orders/export` | CSV (UTF-8 BOM) with the same filters |
| GET/PATCH | `/admin/orders/{number}` | Detail (history, repeat-customer count, allowed transitions) · update notes / tracking / address |
| POST | `/admin/orders/{number}/status` | `{ status, note?, carrier?, tracking_number? }` — enforced state machine (below) |
| GET | `/admin/orders/{number}/invoice` | Order + store legal info for the printable invoice |
| GET/PATCH | `/admin/customers` · `/admin/customers/{id}` | Search, order count & delivered total · `{ is_active, role (admin only), name, phone }`. Disabling revokes tokens. |
| GET/PATCH/DELETE | `/admin/reviews` · `/admin/reviews/{id}` | `status=pending|approved|hidden` · `{ status, admin_reply }` (review text is never editable) |
| GET/PATCH/DELETE | `/admin/messages` · `/admin/messages/{id}` | Contact form messages |
| GET | `/admin/subscribers` | Newsletter subscribers |
| POST | `/admin/uploads` | multipart `{ file, folder: banners|categories|collections|brands|settings }` → `{ path, url }` |
| GET/PUT | `/admin/settings` | **admin role only** — grouped settings; only existing keys can be written |

### Order lifecycle

```
pending (soumise) ─┬─> confirmed ─┬─> processing ─> shipped ─> delivered ─> refunded
                   ├─> processing │                    │
                   └─> cancelled <┴────────────────────┘
```

* Every transition is recorded in `order_status_histories` (actor, note, timestamp) and stamps
  `confirmed_at`, `shipped_at`, `delivered_at`, `cancelled_at` or `refunded_at`.
* `cancelled` / `refunded` return stock to inventory and decrement `sales_count`.
* `delivered` marks cash-on-delivery payments as paid.
* Analytics count *submitted* (all placed), *confirmed* (confirmed or further), *delivered* and
  *cancelled*; revenue is realised revenue from delivered orders only.

## Payment providers

`App\Services\Payments\PaymentGateway` is the contract (`code`, `label`, `isConfigured`,
`initiate(Order): PaymentResult`). Register a class in `config/payments.php`, enable its code in
**Admin → Paramètres → Moyens de paiement actifs**. A gateway may return a `redirectUrl`
(hosted checkout); the storefront follows it automatically. Cash on delivery is implemented;
`StripeGateway` is a disabled skeleton showing where a card provider plugs in.
