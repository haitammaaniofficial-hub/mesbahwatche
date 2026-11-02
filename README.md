# Mesbah Watches — e-commerce platform

French-language, mobile-first store for a Moroccan brand selling men's and women's watches, bags,
wallets, belts, sunglasses, caps and gift packs, priced in MAD, with guest checkout and an admin
dashboard.

| | |
|---|---|
| **backend/** | Laravel 13 · PHP 8.3 · MySQL · Sanctum · REST API (`/api/v1`) |
| **frontend/** | Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Zustand · React Hook Form + Zod · Framer Motion · Lucide |
| **docs/** | [API reference](docs/API.md) · [Deployment guide](docs/DEPLOYMENT.md) |

## Architecture

```
Browser ──► Next.js (storefront + /admin)
              │  Server Components ── cached reads ('use cache' + tags) ──┐
              │  /api/auth/*   BFF: stores Sanctum tokens in httpOnly cookies
              │  /api/proxy/*  same-origin proxy (+ CSRF origin check, cache revalidation)
              ▼                                                         ▼
            Laravel API  ── Services (Cart, Pricing, Coupons, Orders, Payments, Settings) ── MySQL
```

* **No tokens in JavaScript.** Customer and admin tokens live in separate httpOnly cookies; the
  browser only talks to its own origin. Cross-site mutations are rejected by the proxy.
* **Server-side pricing.** Totals, discounts and stock are always recomputed by the API. Placing
  an order is one transaction that locks the variant rows (no overselling).
* **Order state machine.** `pending → confirmed → processing → shipped → delivered → refunded`,
  plus `cancelled`. Every change is logged and timestamped, and cancellation restocks.
* **Funnel analytics.** The dashboard separates submitted, confirmed, delivered and cancelled
  orders. It shows realised revenue, AOV, rates, UTM source and city, and compares each figure
  with the previous period.
* **Extensible.** Payment gateways plug in through `PaymentGateway`. Settings are key/value and
  edited in the admin. Text is French-first and isolated in components, so i18n can be added
  later. Brands are a separate entity, which leaves room for multi-vendor.

### Backend layout

```
app/Enums                      OrderStatus (labels + transitions), PaymentStatus, UserRole…
app/Services/Cart              CartService (guest token / user, merge on login)
app/Services/Pricing           PricingService, CouponValidator, Quote
app/Services/Orders            OrderPlacementService, OrderStatusService, PhoneNumber
app/Services/Payments          PaymentGateway, PaymentManager, Gateways/{CashOnDelivery,Stripe}
app/Services/Catalog           ProductQuery (filters/sort), ProductWriter (variants, taxonomy)
app/Services/Settings          SettingsRepository (cached)
app/Http/Controllers/Api       storefront + auth controllers
app/Http/Controllers/Api/Admin back-office controllers (CrudController base for simple entities)
app/Http/Requests              Form Requests (Auth, Storefront, Admin)
app/Http/Resources             API Resources (admin-only fields gated by route name)
database/seeders               Settings, admin user, shipping, categories, ShopImportSeeder (real products), trust content, DemoContentSeeder
tests/Feature                  checkout, coupons, stock, lifecycle, auth/roles, admin catalogue, reviews
```

### Frontend layout

```
src/app/(shop)                 storefront: /, /boutique, /hommes, /femmes, /packs, /collections, /offres,
                               /categorie/[slug], /produit/[slug], /recherche, /favoris, /panier,
                               /commande (+ /confirmation/[number]), /compte/*, /contact, /a-propos, /faq,
                               /livraison-paiement, /retours-echanges, /conditions, /confidentialite
src/app/admin                  /admin/connexion + (panel): dashboard, commandes, produits, inventaire,
                               catégories, collections, marques, codes promo, avis, clients, bannières,
                               pages, FAQ, messages, livraison, paramètres
src/app/api                    auth BFF, proxy, revalidate
src/components/ui              Button, Field/Input/Select, Dialog (modal + drawers), Tabs, Accordion,
                               Dropdown, Breadcrumbs, Pagination, Table, Badge, Skeleton, EmptyState…
src/components/{layout,home,product,shop,cart,checkout,account,content,admin}
src/lib                        api/ (cached catalogue, client, proxy helpers), schemas (Zod), analytics…
src/stores                     cart, session, wishlist (Zustand)
```

## Local setup

Requirements: PHP 8.3+ with `pdo_mysql`, `gd`, `intl`, `bcmath`; Composer; MySQL 8+; Node 22.13+.

```bash
# 1. API
cd backend
composer install
cp .env.example .env          # set DB_*, ADMIN_EMAIL, ADMIN_PASSWORD
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan db:seed --class=DemoContentSeeder   # optional, local only: sample orders & reviews
php artisan serve                                # http://localhost:8000
```

```bash
# 2. Storefront (in a second terminal; the API must be running)
cd frontend
npm install
cp .env.example .env.local    # set NEXT_IMAGES_ALLOW_LOCAL_IP=true for localhost images
npm run dev                   # http://localhost:3000 — admin at /admin
```

> **This workspace:** MySQL runs on port **3307**, databases `mesbah` and `mesbah_test`. The
> local admin account is in `backend/.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Without
> `ADMIN_PASSWORD`, the seeder generates one and prints it once.

### Quality

```bash
cd backend  && php artisan test && ./vendor/bin/pint --test
cd frontend && npm run lint && npm run typecheck && npm run build
```

## Business rules

Only rules the brand has published are encoded. Everything else is a setting to confirm in the admin.

| Rule | Source | Where |
|---|---|---|
| Delivery in 24–48 h | site shipping policy | `shipping.delivery_delay`, shipping method |
| No refunds | site refund policy | `policy.refunds_accepted = false`, Retours page |
| Free exchange if damaged or our error; otherwise 70 DH; request within 48 h of delivery | site refund policy | `policy.*`, Retours page, FAQ |
| WhatsApp +212 787 512 386, Instagram @mesbahwatches, TikTok @mesbah_watch | site footer | Contact settings |
| Watches sold as "Boîte simple" or "Avec coffret" | site catalogue | variant option `Emballage` |
| **Delivery fee** | *not published* | left empty, so the checkout says "confirmé par téléphone". Set it in **Admin → Livraison** |
| **Payment methods** | *not published* | cash on delivery enabled by default. Confirm in **Admin → Paramètres** |
| Promotions / "1+1=3" offers | *not specified* | use coupons or `compare_at_price` only for real reductions |

### Honesty safeguards (no fabricated social proof)

* Reviews are always moderated. They are labelled "Achat vérifié" only when they are tied to a
  delivered order, and the admin cannot edit review text. Review sections and `aggregateRating`
  structured data are hidden when there are no reviews.
* No fake scarcity: "Plus que N en stock" comes from real stock, below the low-stock threshold.
* No fake discounts: a crossed-out price shows only when `compare_at_price > price`, and the
  validator enforces it.
* `DemoContentSeeder` refuses to run in production, and every sample review it creates is
  prefixed `[Démo]`.

## Catalogue and copyright notice

The live site lists third-party luxury trademarks (e.g. Rolex, Cartier, Chanel, LV) with
"master qualité" wording. This project does **not** reproduce those product names, logos or the
brand marquee. `ShopImportSeeder` imports only the products sold under their own maker's name
(Oliya, Bolun, Sunlifex, Curren, IEKE, Naviforce, SKMEI). Selling replicas that carry protected trademarks exposes the business to
infringement claims and platform bans (Meta and TikTok ads, payment providers). Load only
products you have the right to sell, with your own photos and videos.
