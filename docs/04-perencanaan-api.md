# 📘 Destinesia — Tahap 6: Perencanaan API & Peta Halaman Frontend

> Prefix `/api/v1`. Konten bilingual: API mengembalikan **objek i18n penuh** secara default; parameter opsional `?lang=id|en` menyaring respons untuk payload ramping.

## 6.1 Konvensi Response (Seragam)

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 384, "totalPages": 32 }
}
```

Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "issue": "..." }] }` dengan kode HTTP semantik (400/401/403/404/409/422/429/500).

## 6.2 Identifikasi Resource per Modul

| Modul | Resource / Endpoint | Akses |
|---|---|---|
| **Auth (Admin)** | `POST /auth/login` · `POST /auth/refresh` · `POST /auth/logout` · `GET /auth/me` | Admin |
| **Admins** | `GET /admin/admins` · `POST /admin/admins` · `GET/PATCH/DELETE /admin/admins/:id` | Super Admin |
| **Provinces** | `GET /provinces` · `GET /provinces/:slug` · `GET /provinces/:slug/places` — CRUD: `POST/PATCH/DELETE /admin/provinces/:id` | Public · Admin |
| **Categories** | `GET /categories` · `GET /categories/:slug/places` — CRUD admin | Public · Admin |
| **Facilities** | `GET /facilities` — CRUD admin | Public · Admin |
| **Places** | `GET /places` (q, province, regency, category, facilities, priceMin/Max, rating, hiddenGem, operationalStatus, sort, page/limit, lang) · `GET /places/:slug` · `GET /places/featured` · `GET /places/hidden-gems` · `GET /places/nearby?lat&lng&radius` — CRUD: `POST/PATCH/DELETE /admin/places/:id` · `PATCH /admin/places/:id/status` | Public · Admin |
| **Map** | `GET /map/markers` (GeoJSON ringan seluruh destinasi published untuk peta interaktif + cluster; filter province/category) | Public |
| **Galleries / Media** | `GET /places/:id/gallery` — `POST /admin/places/:id/gallery` (upload MinIO) · `PATCH/DELETE /admin/gallery/:id` · `PATCH /admin/places/:id/gallery/reorder` | Public · Admin |
| **Reviews (seeded)** | `GET /places/:id/reviews` (pagination) — kelola: `POST/DELETE /admin/places/:id/reviews` | Public · Admin |
| **Travel Tips** | `GET /tips` · `GET /tips/:slug` — CRUD admin | Public · Admin |
| **FAQs** | `GET /faqs` — CRUD admin | Public · Admin |
| **Static Pages** | `GET /pages/:slug` — `PATCH /admin/pages/:slug` | Public · Admin |
| **Contact** | `POST /contact` (rate-limited + honeypot) — `GET /admin/contact-messages` · `PATCH /admin/contact-messages/:id/status` | Public · Admin |
| **Statistics** | `GET /admin/stats/overview` · `GET /admin/stats/places/top` · `GET /admin/stats/places/:id/views?range=30d` · `GET /admin/stats/languages` | Admin |
| **Settings** | `GET /settings` (hanya `isPublic: true`) — `GET/PUT /admin/settings` | Public · Admin |
| **Logs** | `GET /admin/logs` | Super Admin |
| **System** | `GET /health` · `GET /docs` (Swagger UI) · `GET /sitemap.xml` | Public |

## 6.3 Peta Halaman Frontend (Next.js + i18n)

Routing berlokal: `/{locale}/...` (`/id`, `/en`) via **next-intl** (App Router) — pergantian bahasa adalah navigasi client-side **tanpa full reload**, dengan `hreflang` otomatis untuk SEO.

| Halaman | Route | Sumber Data | Rendering |
|---|---|---|---|
| Home | `/{locale}` | featured, hidden gems, kategori, provinsi, stats ringkas | SSG + ISR |
| Explore Destinations | `/{locale}/destinations` | `GET /places` (filter/search) | SSR/CSR hybrid |
| Destination Detail | `/{locale}/destinations/[slug]` | `GET /places/:slug`, gallery, reviews, peta | SSG + ISR |
| Categories & detail | `/{locale}/categories`, `/[slug]` | categories + places | SSG + ISR |
| Provinces & detail | `/{locale}/provinces`, `/[slug]` | provinces + places | SSG + ISR |
| Interactive Map | `/{locale}/map` | `GET /map/markers` | CSR (Leaflet, dynamic import) |
| Gallery | `/{locale}/gallery` | agregat foto lintas destinasi (lightbox) | SSR |
| About Indonesia | `/{locale}/about-indonesia` | `static_pages` | SSG |
| About Destinesia | `/{locale}/about` | `static_pages` | SSG |
| Travel Tips & detail | `/{locale}/tips`, `/tips/[slug]` | `travel_tips` | SSG + ISR |
| FAQ | `/{locale}/faq` | `faqs` | SSG |
| Contact | `/{locale}/contact` | `POST /contact` | SSR + form client |
| Privacy / Terms | `/{locale}/privacy-policy`, `/terms-of-service` | `static_pages` | SSG |
| 404 / 500 | `not-found.tsx`, `error.tsx` | — | statik bilingual |
| Admin Dashboard | `/admin/**` (di luar routing locale publik, protected) | seluruh endpoint admin | CSR |
