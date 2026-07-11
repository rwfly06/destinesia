# 🌏 Destinesia

> **Discover Every Destination Across Indonesia.**

Portal informasi wisata Indonesia — 38 provinsi, 380+ destinasi, bilingual (ID/EN). Murni media eksplorasi & informasi: **tanpa transaksi, tanpa booking, tanpa iklan**.

Proyek portofolio Full Stack sekaligus tugas mata kuliah, dibangun dengan praktik industri: clean architecture, RESTful API, i18n, WCAG, SEO, dan container-first.

## 🧰 Tech Stack

| Layer | Teknologi |
|---|---|
| Database | MongoDB 7 |
| Backend | ExpressJS 5 (REST API) + Swagger (OpenAPI-first) |
| Frontend | Next.js 15 (React 19 + TypeScript) |
| Object Storage | MinIO (S3-compatible) |
| Container | Docker & Docker Compose |
| Dev Environment | GitHub Codespaces (devcontainer) |

## 🚀 Menjalankan Proyek

### Prasyarat

- Node.js ≥ 20 dan npm
- Docker Desktop (untuk MongoDB + MinIO)

### Mode Development (disarankan)

```bash
# 1. Salin konfigurasi environment
cp .env.example .env

# 2. Jalankan infrastruktur (MongoDB + MinIO + init bucket)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d mongo minio minio-init

# 3. Install dependencies (root — npm workspaces)
npm install

# 4. Seed master data (38 provinsi, kategori, fasilitas, admin, dst.)
npm run seed

# 5. Jalankan API & Web (dua terminal)
npm run dev:api   # http://localhost:5000  (Swagger: /docs)
npm run dev:web   # http://localhost:3000
```

### Mode Full Docker

```bash
cp .env.example .env
docker compose up --build
```

| Layanan | URL |
|---|---|
| Web | http://localhost:3000 |
| API | http://localhost:5000/api/v1 |
| Swagger Docs | http://localhost:5000/docs |
| API Health | http://localhost:5000/health |
| MinIO Console (dev) | http://localhost:9001 |

> Kredensial admin awal diatur via `SEED_ADMIN_*` di `.env` (default dev: `admin@destinesia.id`). **Ganti di lingkungan non-lokal.**

## 📁 Struktur Proyek

```
destinesia/
├── apps/api/      # ExpressJS REST API (clean architecture)
├── apps/web/      # Next.js frontend (App Router + TypeScript)
├── seed/          # Dataset JSON + seeder idempotent
├── docs/          # Dokumen analisis & desain (Tahap 1–7)
├── .devcontainer/ # GitHub Codespaces
└── docker-compose.yml
```

## 📚 Dokumentasi

| Dokumen | Isi |
|---|---|
| [docs/01-analisis-sistem.md](docs/01-analisis-sistem.md) | Analisis sistem & analisis data (Tahap 1–2) |
| [docs/02-desain-database.md](docs/02-desain-database.md) | Desain 16 collection MongoDB & relasi (Tahap 3–4) |
| [docs/03-desain-dataset.md](docs/03-desain-dataset.md) | Desain dataset 380+ destinasi & strategi seeding (Tahap 5) |
| [docs/04-perencanaan-api.md](docs/04-perencanaan-api.md) | Perencanaan API & peta halaman frontend (Tahap 6) |
| [docs/05-arsitektur.md](docs/05-arsitektur.md) | Arsitektur, struktur proyek, keamanan, roadmap (Tahap 7) |

## 🗺️ Roadmap

- [x] **M0 — Fondasi**: monorepo, Docker Compose, devcontainer, CI, API skeleton, web landing, seeder master data
- [ ] **M1 — Backend inti**: auth admin, models, CRUD master data
- [ ] **M2 — Places + Media**: CRUD destinasi, upload MinIO, search/filter/nearby, map markers
- [ ] **M3 — Dataset**: 38 × ≥10 destinasi, media, reviews dummy, statistik
- [ ] **M4 — Frontend publik**: seluruh halaman + i18n + peta + SEO
- [ ] **M5 — Admin dashboard**
- [ ] **M6 — Hardening & rilis v1.0.0**

## 📄 Lisensi

MIT
