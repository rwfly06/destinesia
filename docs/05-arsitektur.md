# 📘 Destinesia — Tahap 7: Arsitektur Sistem & Struktur Proyek

## 7.1 Arsitektur Sistem (High-Level)

```mermaid
flowchart LR
    subgraph Client
        B["Browser<br/>(Visitor / Admin)"]
    end

    subgraph Docker["Docker Compose — network: destinesia-net"]
        W["web<br/>Next.js (React + TS)<br/>SSG/ISR/SSR + i18n"]
        A["api<br/>ExpressJS REST API<br/>+ Swagger UI /docs"]
        M[("mongo<br/>MongoDB 7")]
        S[("minio<br/>Object Storage")]
    end

    B -->|HTTPS| W
    B -->|"/api/v1 (HTTPS)"| A
    W -->|"fetch server-side<br/>(SSG/ISR/SSR)"| A
    A -->|Mongoose Driver| M
    A -->|"S3 SDK (upload/delete)"| S
    B -->|"GET gambar publik<br/>(read-only)"| S
```

**Keputusan arsitektural:**

| # | Keputusan | Alasan |
|---|---|---|
| A1 | Frontend & backend **dua service terpisah** (bukan Next.js API routes) | Sesuai requirement (Express + Swagger); pemisahan concern; API dapat dikonsumsi klien lain |
| A2 | API **stateless** — sesi hanya via JWT + refresh token di DB | Siap horizontal scaling (NFR-06) |
| A3 | Browser membaca gambar **langsung dari MinIO** (read-only publik), penulisan hanya lewat API | Hemat bandwidth API; kredensial tulis tidak menyentuh client (least privilege) |
| A4 | Next.js fetch **server-side** ke API untuk halaman SSG/ISR | SEO maksimal + muat cepat; CSR hanya fitur interaktif (peta, filter live, admin) |
| A5 | Satu `docker-compose.yml` + `docker-compose.dev.yml` override | `docker compose up` = lingkungan lengkap (NFR-09); Codespaces memakai compose yang sama |

## 7.2 Struktur Repositori (Monorepo — npm workspaces)

```
destinesia/
├── .devcontainer/devcontainer.json   # GitHub Codespaces
├── .github/workflows/                # CI: ci-api.yml, ci-web.yml
├── apps/
│   ├── api/                          # ExpressJS (lihat 7.3)
│   └── web/                          # Next.js (lihat 7.4)
├── seed/
│   ├── data/                         # provinces, categories, facilities, faqs, settings, places/*
│   └── src/                          # pipeline seeder idempotent
├── docs/                             # dokumen analisis & desain (01–05)
├── docker-compose.yml                # mongo, minio, minio-init, api, web
├── docker-compose.dev.yml            # override dev (expose port infra)
├── .env.example
└── package.json                      # npm workspaces: apps/*, seed
```

**Alasan monorepo:** satu repo portofolio mudah dinilai; konvensi berbagi (ESLint, Prettier); satu perintah compose; riwayat Git terpadu.

## 7.3 Struktur Backend — `apps/api` (Clean Architecture)

```
apps/api/src/
├── config/            # env parsing (zod), koneksi mongo, klien minio
├── routes/            # definisi route per modul → controller
├── controllers/       # HTTP layer: parsing request → service → response      (M1)
├── services/          # business logic murni (tanpa req/res)                  (M1)
├── repositories/      # akses data: query mongoose per collection             (M1)
├── models/            # skema mongoose + $jsonSchema sinkron                  (M1)
├── middlewares/       # auth, rbac, validate, rateLimit, errorHandler
├── validators/        # skema zod per endpoint                                (M1)
├── utils/             # slugify, pagination, apiResponse, objectKey builder   (M1)
├── docs/              # openapi.yaml + setup swagger-ui
├── jobs/              # agregasi statistik, purge token                       (M5)
├── app.js             # komposisi express app (tanpa listen) — testable
└── server.js          # entrypoint listen + graceful shutdown
```

**Dependency rule:** `routes → controllers → services → repositories → models`. Lapisan dalam tidak mengetahui lapisan luar; `services` tidak menyentuh `req/res` sehingga dapat diuji tanpa HTTP.

**Strategi Swagger:** **OpenAPI-first** — `openapi.yaml` sebagai sumber kebenaran, disajikan via `swagger-ui-express` di `GET /docs`. Spesifikasi bisa direview terpisah dari kode dan dipakai untuk contract testing / generate types frontend.

## 7.4 Struktur Frontend — `apps/web` (Next.js App Router + i18n)

```
apps/web/src/
├── app/
│   ├── [locale]/                # id | en — next-intl                          (M4)
│   │   ├── page.tsx             # Home
│   │   ├── destinations/  categories/  provinces/  map/  gallery/
│   │   ├── tips/  faq/  about/  about-indonesia/  contact/
│   │   ├── privacy-policy/  terms-of-service/
│   │   └── layout.tsx  not-found.tsx  error.tsx
│   ├── admin/                   # dashboard protected (di luar locale publik)  (M5)
│   └── sitemap.ts  robots.ts                                                  (M4)
├── components/
│   ├── ui/                      # Button, Card, Badge, Input, Skeleton, Modal
│   ├── layout/                  # Navbar, Footer, LanguageSwitcher, Breadcrumb
│   ├── destination/             # DestinationCard, FilterBar, TicketTable, ...
│   ├── media/                   # GalleryGrid, Lightbox, OptimizedImage
│   └── map/                     # MapView, MarkerCluster, NearbyRoute
├── lib/                         # api client, seo helpers (JSON-LD), format, MyList
├── messages/                    # id.json, en.json — seluruh UI string
├── i18n/                        # konfigurasi next-intl, middleware locale
└── styles/
```

**Prinsip komponen reusable:** `ui/` bebas domain; komponen domain menerima data via props bertipe — tidak fetch sendiri; fetching hanya di server components / hooks halaman. `LanguageSwitcher` mengganti segmen `[locale]` via router — **tanpa full reload**.

## 7.5 Docker Compose & Environment

| Service | Image/Build | Port | Healthcheck | Catatan |
|---|---|---|---|---|
| `mongo` | `mongo:7` | 27017 (internal; dev: expose) | `mongosh ping` | auth aktif |
| `minio` | `minio/minio` | 9000 / 9001 (console, dev) | health endpoint | media publik read-only |
| `minio-init` | `minio/mc` one-shot | — | — | buat bucket + kebijakan download, lalu exit |
| `api` | build `apps/api` | 5000 | `GET /health` | depends_on mongo+minio healthy |
| `web` | build `apps/web` | 3000 | — | depends_on api healthy |

Variabel lingkungan terpusat di `.env` (template: `.env.example`): kredensial Mongo/MinIO, `MONGO_URI`, secret & TTL JWT, endpoint MinIO, `MEDIA_BASE_URL`, `NEXT_PUBLIC_API_URL`, kredensial seed admin.

## 7.6 Pemetaan Keamanan (Security by Design)

| Ancaman (OWASP) | Mitigasi |
|---|---|
| Broken Access Control | Middleware `auth` + `rbac(role)` di seluruh `/admin/*`; super-admin-only untuk admins & logs |
| Injection (NoSQL) | Validasi zod semua input; tidak pernah meneruskan query mentah; sanitasi operator |
| Cryptographic Failures | bcrypt untuk password; refresh token disimpan sebagai hash; secrets hanya via env |
| Insecure Design | Tidak ada endpoint transaksi/pembayaran (by scope); contact form: rate limit + honeypot |
| Security Misconfiguration | `helmet`, CORS whitelist, MinIO kredensial non-root, Mongo tidak diekspos publik |
| Vulnerable Components | `npm audit` di CI + Dependabot |
| Auth Failures | JWT pendek + refresh revocable (logout/blokir), lockout percobaan berulang |
| Upload Abuse | Validasi mimetype + ukuran + re-encode WebP; objectKey digenerate server |

## 7.7 Alur Kerja Pengembangan

- **Branching:** `main` (protected) ← PR dari `feat/*`, `fix/*`, `docs/*`; **Conventional Commits**.
- **CI (GitHub Actions):** lint + typecheck + test + build untuk api & web pada setiap PR.
- **Codespaces:** devcontainer menjalankan `npm install` + compose infra otomatis, forward port 3000/5000/9000/9001.
- **Kualitas:** ESLint + Prettier shared config; test unit services + integration API (Supertest).

## 7.8 Roadmap Implementasi (Milestone)

| M | Deliverable | Definition of Done | Status |
|---|---|---|---|
| **M0 — Fondasi** | Monorepo, compose (mongo+minio+init bucket), devcontainer, CI, API skeleton (/health, /docs), web landing, seeder master data | `docker compose up` sehat; test API hijau; seed master data sukses | ✅ |
| **M1 — Backend inti** | Auth admin, models + validator seluruh collection, CRUD provinces/categories/facilities/settings/faqs, Swagger modul terkait | Test integration hijau; `/docs` lengkap modul M1 | 🔜 |
| **M2 — Places + Media** | CRUD places (bilingual), upload MinIO, galleries, search/filter/nearby, map markers, tips/pages/contact | Query utama terindeks (cek `explain()`) | 🔜 |
| **M3 — Seeder & Dataset** | 38 file provinsi (≥10 destinasi/file), media WebP ke MinIO, reviews dummy, statistik, agregasi rating | Laporan integritas nol pelanggaran; ≥ 380 destinasi published | 🔜 |
| **M4 — Frontend publik** | Seluruh halaman publik + i18n + peta + lightbox + SEO (JSON-LD, hreflang, sitemap) | Lighthouse ≥ 90; ganti bahasa tanpa reload | 🔜 |
| **M5 — Admin dashboard** | Seluruh CRUD + statistik + pesan kontak + kelola admin + audit log | FR-14…FR-24 terpenuhi | 🔜 |
| **M6 — Hardening & rilis** | Rate limit, checklist keamanan 7.6, README + docs final, tag `v1.0.0` | Clone bersih → `docker compose up` → aplikasi lengkap | 🔜 |
