# Deployment guide

Target: one Linux server (or two) running **Laravel 13 (PHP 8.3+)**, **MySQL 8+**, and
**Next.js 16 (Node 22.13+)** behind Nginx with HTTPS. Example domains:

* `https://mesbahwatches.shop` → Next.js storefront + admin (port 3000)
* `https://api.mesbahwatches.shop` → Laravel API (PHP-FPM)

## 1. Backend (Laravel)

```bash
cd backend
composer install --no-dev --optimize-autoloader
cp .env.example .env            # then edit — see below
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force     # settings, admin user, shipping, trust pages, categories, imported products
php artisan storage:link
php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan event:cache
```

Production `.env` essentials:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.mesbahwatches.shop
DB_HOST=… DB_DATABASE=mesbah DB_USERNAME=mesbah DB_PASSWORD=…   # dedicated MySQL user
FRONTEND_URL=https://mesbahwatches.shop
CORS_ALLOWED_ORIGINS=https://mesbahwatches.shop
TRUSTED_PROXIES=127.0.0.1                # IP of the Next.js server / load balancer
QUEUE_CONNECTION=database                 # or redis
CACHE_STORE=database                      # or redis
MAIL_MAILER=smtp  MAIL_HOST=…  MAIL_USERNAME=…  MAIL_PASSWORD=…  MAIL_FROM_ADDRESS=commandes@mesbahwatches.shop
ADMIN_EMAIL=…  ADMIN_PASSWORD=…           # only used by the first db:seed — remove afterwards
SESSION_SECURE_COOKIE=true
```

> `ShopImportSeeder` loads the products imported from the previous Shopify store (downloading
> their photos if `storage/app/public/products/imported` is empty). Set real stock in the admin
> before opening the shop. **Never run
> `DemoContentSeeder` in production** (it refuses to).

### Background processes

Queue worker (order e-mails, password resets) — Supervisor example:

```ini
[program:mesbah-queue]
command=php /var/www/mesbah/backend/artisan queue:work --sleep=3 --tries=3 --max-time=3600
user=www-data
autostart=true
autorestart=true
numprocs=1
```

Scheduler (prunes abandoned carts and expired tokens) — crontab:

```cron
* * * * * cd /var/www/mesbah/backend && php artisan schedule:run >> /dev/null 2>&1
```

### Nginx (API)

```nginx
server {
    server_name api.mesbahwatches.shop;
    root /var/www/mesbah/backend/public;
    index index.php;
    client_max_body_size 12m;            # product image uploads

    location / { try_files $uri $uri/ /index.php?$query_string; }
    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }
    location /storage/ { expires 30d; add_header Cache-Control "public"; }
    location ~ /\.(?!well-known) { deny all; }
}
```

Storage: uploads live in `storage/app/public` (served via the `public/storage` symlink). Back it
up with the database. To use S3, set `FILESYSTEM_DISK`/the `public` disk driver to `s3` and
point `NEXT_PUBLIC_API_URL`-based image patterns at the bucket domain.

## 2. Frontend (Next.js)

```bash
cd frontend
npm ci
cp .env.example .env.production   # then edit
npm run build                     # the API must be reachable: pages are prerendered from it
npm run start -- --port 3000      # or via pm2 / systemd
```

```dotenv
API_URL=https://api.mesbahwatches.shop          # or an internal URL such as http://127.0.0.1:8000
NEXT_PUBLIC_API_URL=https://api.mesbahwatches.shop
NEXT_PUBLIC_SITE_URL=https://mesbahwatches.shop
REVALIDATE_SECRET=<long random string>
NEXT_IMAGES_ALLOW_LOCAL_IP=false
NEXT_PUBLIC_META_PIXEL_ID=     # optional, loaded only after cookie consent
NEXT_PUBLIC_GA_ID=             # optional, loaded only after cookie consent
```

systemd unit example:

```ini
[Service]
WorkingDirectory=/var/www/mesbah/frontend
ExecStart=/usr/bin/npm run start -- --port 3000
Environment=NODE_ENV=production
Restart=always
User=www-data
```

Nginx (storefront) proxies everything to `127.0.0.1:3000` and must forward the client IP:

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

### Caching & revalidation

Catalogue reads use `'use cache'` with tags `catalog`, `content`, `settings`. Every successful
write through the admin purges the matching tag automatically. To purge from elsewhere
(deploy hook, cron):

```bash
curl -X POST https://mesbahwatches.shop/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" -H "content-type: application/json" \
  -d '{"tags":["catalog","content","settings"]}'
```

## 3. Release checklist

- [ ] HTTPS on both domains; `APP_DEBUG=false`; strong DB and admin passwords
- [ ] `ADMIN_PASSWORD` removed from `.env` after the first seed
- [ ] Real catalogue, real photos and videos uploaded; demo products deleted
- [ ] **Admin → Livraison**: delivery fee confirmed (left empty = "confirmé par téléphone")
- [ ] **Admin → Paramètres**: payment methods, contact e-mail, legal name / ICE for invoices
- [ ] **Admin → Pages**: privacy policy and terms reviewed by a legal adviser (remove the `[à compléter]` markers); "À propos" written by the brand
- [ ] Mail delivery tested (order confirmation + password reset)
- [ ] Queue worker and scheduler running
- [ ] Database + `storage/app/public` backups scheduled
- [ ] Optional: Meta Pixel / GA IDs set (they load only after consent)
