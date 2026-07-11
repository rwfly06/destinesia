# 📘 Destinesia — Tahap 3 & 4: Perancangan Database MongoDB dan Relasi Data

## Konvensi Tipe i18n

Seluruh konten teks memakai pola **objek i18n ternested** (bukan field datar `name_id`/`name_en`):

```js
I18nString = { id: String (required), en: String (required) }
```

**Alasan:** (a) menghindari tabrakan penamaan dengan foreign key seperti `categoryId`; (b) mudah diproyeksikan per-locale (`"name.en"`); (c) extensible ke bahasa ketiga tanpa migrasi struktur.

**16 collection:** `users`, `provinces`, `categories`, `facilities`, `tourist_places`, `galleries`, `reviews`, `statistics`, `settings`, `activity_logs`, `refresh_tokens`, `static_pages`, `travel_tips`, `faqs`, `contact_messages`, + bucket MinIO `destinesia` (bagian desain penyimpanan).

> Semua collection menggunakan `$jsonSchema` validator di level database dan `timestamps` otomatis kecuali disebutkan lain.

---

## Tahap 3 — Perancangan Collection

### 3.1 `users` — akun admin

**Tujuan:** akun pengelola sistem (admin & super admin). Tidak ada akun publik pada rilis awal.

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `name` | String | ✔ | — | 3–100 |
| `email` | String | ✔ | — | email valid, unik, lowercase |
| `passwordHash` | String | ✔ | — | bcrypt; tak pernah diserialisasi ke response |
| `role` | String | ✔ | `"admin"` | enum: `admin`, `super_admin` |
| `avatar` | Object | ✖ | `null` | `{ objectKey }` |
| `isActive` | Boolean | ✔ | `true` | — |
| `lastLoginAt` | Date | ✖ | `null` | — |

**Index:** `{ email: 1 }` unique · `{ role: 1, isActive: 1 }`
**Relasi:** dirujuk `tourist_places.createdBy`, `activity_logs.userId`, `refresh_tokens.userId`, `contact_messages.handledBy`.

```json
{ "_id": "66aa01...", "name": "Admin Destinesia", "email": "admin@destinesia.id",
  "passwordHash": "$2b$10$...", "role": "super_admin", "isActive": true,
  "createdAt": "2026-06-01T00:00:00Z", "updatedAt": "2026-07-01T00:00:00Z" }
```

### 3.2 `provinces`

**Tujuan:** master 38 provinsi — poros navigasi lokasi.

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `name` | I18nString | ✔ | — | unik per locale |
| `slug` | String | ✔ | — | unik, kebab-case |
| `code` | String | ✔ | — | kode BPS 2 digit, unik |
| `island` | String | ✔ | — | enum: `sumatera`, `jawa`, `kalimantan`, `sulawesi`, `bali-nusa-tenggara`, `maluku`, `papua` |
| `capital` | String | ✔ | — | — |
| `description` | I18nString | ✖ | `{id:"",en:""}` | — |
| `image` | Object | ✖ | `null` | `{ objectKey }` |
| `centroid` | GeoJSON Point | ✔ | — | untuk zoom awal peta provinsi |
| `placeCount` | Number | ✔ | `0` | ≥ 0 (denormalisasi) |

**Index:** `{ slug: 1 }` unique · `{ code: 1 }` unique · `{ island: 1 }`
**Relasi:** One-to-Many → `tourist_places` (referenced).

```json
{ "_id": "66ab51...", "name": { "id": "Bali", "en": "Bali" }, "slug": "bali",
  "code": "51", "island": "bali-nusa-tenggara", "capital": "Denpasar",
  "description": { "id": "Pulau Dewata...", "en": "The Island of the Gods..." },
  "centroid": { "type": "Point", "coordinates": [115.1889, -8.4095] },
  "placeCount": 12 }
```

### 3.3 `categories`

**Tujuan:** taksonomi 16 kategori wisata bilingual.

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `name` | I18nString | ✔ | — | unik |
| `slug` | String | ✔ | — | unik |
| `icon` | String | ✖ | `null` | nama ikon UI |
| `description` | I18nString | ✖ | — | — |
| `image` | Object | ✖ | `null` | `{ objectKey }` |
| `placeCount` | Number | ✔ | `0` | ≥ 0 |
| `order` | Number | ✔ | `0` | urutan tampil |
| `isActive` | Boolean | ✔ | `true` | — |

**Index:** `{ slug: 1 }` unique · `{ isActive: 1, order: 1 }`
**Daftar kategori:** Wisata Alam/Nature · Pantai/Beach · Gunung/Mountain · Air Terjun/Waterfall · Danau/Lake · Pulau/Island · Wisata Budaya/Cultural · Wisata Sejarah/Historical · Wisata Religi/Religious · Desa Wisata/Tourism Village · Museum · Taman Nasional/National Park · Goa/Cave · Kuliner Khas/Culinary · Ekowisata/Ecotourism · Agrowisata/Agrotourism. *(Hidden Gem = flag, lihat D6.)*

### 3.4 `facilities`

**Tujuan:** master fasilitas bilingual (Parkir/Parking, Toilet/Restroom, Mushola/Prayer Room, dst.).

| Field | Tipe | Req | Default |
|---|---|---|---|
| `name` | I18nString | ✔ | — |
| `slug` | String | ✔ | — (unik) |
| `icon` | String | ✖ | `null` |
| `isActive` | Boolean | ✔ | `true` |

**Index:** `{ slug: 1 }` unique · **Relasi:** Many-to-Many dengan `tourist_places` via `facilityIds`.

### 3.5 `tourist_places` ⭐ (collection inti)

**Tujuan:** seluruh data destinasi wisata, bilingual, geospasial.

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `name` | I18nString | ✔ | — | 3–150/locale (Nama Indonesia + Inggris) |
| `slug` | String | ✔ | — | unik, kebab-case, immutable setelah publish |
| `thumbnail` | Object | ✔ | — | `{ objectKey, alt: I18nString }` |
| `shortDescription` | I18nString | ✔ | — | ≤ 250/locale (kartu + meta description) |
| `description` | I18nString | ✔ | — | ≥ 100/locale |
| `history` | I18nString | ✖ | `{id:"",en:""}` | — |
| `categoryId` | ObjectId | ✔ | — | ada di `categories` |
| `provinceId` | ObjectId | ✔ | — | ada di `provinces` |
| `regency` | String | ✔ | — | kabupaten/kota |
| `district` | String | ✖ | `null` | kecamatan (jika tersedia) |
| `address` | String | ✔ | — | alamat lengkap |
| `postalCode` | String | ✖ | `null` | 5 digit |
| `location` | GeoJSON Point | ✔ | — | `[lng, lat]`; bounding box Indonesia |
| `googleMapsUrl` | String | ✔ | — | URL valid (deep-link) |
| `ticketPrices` | [Object] emb. | ✔ | — | `{ label: I18nString, price ≥ 0, currency: "IDR", note: I18nString? }`; min 1; gratis = price 0 |
| `openingHours` | [Object] emb. | ✔ | — | 7 item `{ day: 0–6, open: "HH:mm", close: "HH:mm", isClosed }` — jam + hari operasional |
| `contact` | Object emb. | ✖ | `{}` | `{ phone, email, whatsapp }` |
| `website` | String | ✖ | `null` | URL valid |
| `socialMedia` | Object emb. | ✖ | `{}` | `{ instagram, facebook, tiktok, youtube }` |
| `facilityIds` | [ObjectId] | ✖ | `[]` | tiap id ada di `facilities` |
| `tags` | [String] | ✖ | `[]` | ≤ 15, lowercase, bahasa-netral |
| `operationalStatus` | String | ✔ | `"open"` | enum: `open`, `temporarily_closed`, `permanently_closed`, `under_renovation` |
| `status` | String | ✔ | `"draft"` | enum publikasi: `draft`, `published`, `archived` |
| `isFeatured` | Boolean | ✔ | `false` | — |
| `isHiddenGem` | Boolean | ✔ | `false` | — |
| `ratingAvg` | Number | ✔ | `0` | 0–5, 1 desimal (agregat dari reviews) |
| `reviewCount` | Number | ✔ | `0` | ≥ 0 (dummy ter-seed) |
| `viewCount` | Number | ✔ | `0` | ≥ 0 |
| `estimatedVisitorsPerYear` | Number | ✖ | `null` | ≥ 0 (dummy) |
| `seo` | Object emb. | ✖ | `{}` | `{ metaTitle: I18nString, metaDescription: I18nString }` |
| `createdBy`/`updatedBy` | ObjectId | ✔ | — | ref `users` |

**Index:**
- `{ slug: 1 }` unique
- `{ status: 1, provinceId: 1 }` · `{ status: 1, categoryId: 1 }` — filter utama
- `{ status: 1, ratingAvg: -1 }` · `{ status: 1, viewCount: -1 }` — sorting populer
- `{ status: 1, isFeatured: 1 }` · `{ status: 1, isHiddenGem: 1 }` — kurasi beranda
- `{ location: "2dsphere" }` — nearby & peta
- Text: `{ "name.id", "name.en", "shortDescription.id", "shortDescription.en", tags }` (`default_language: none`) — pencarian bilingual satu index

**Keputusan embed vs reference:**
- `ticketPrices`, `openingHours`, `contact`, `socialMedia`, `seo` → **embedded**: bounded, tidak dirujuk entitas lain, selalu dibaca bersama detail (*store together what is accessed together*).
- `provinceId`, `categoryId`, `facilityIds` → **referenced**: master yang namanya bisa berubah; embed memaksa update massal 380+ dokumen.
- Foto galeri → **collection terpisah**: unbounded dan tidak dibutuhkan di list view.

Contoh dokumen: lihat [seed/data/places/bali.json](../seed/data/places/bali.json) (format sumber) — transformasi ke bentuk database dilakukan seeder.

### 3.6 `galleries`

**Tujuan:** metadata foto galeri (file di MinIO), mendukung lightbox & aksesibilitas.

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `placeId` | ObjectId | ✔ | — | ref `tourist_places` |
| `objectKey` | String | ✔ | — | unik; pola `places/{slug}/gallery-{n}.webp` |
| `caption` | I18nString | ✖ | `{id:"",en:""}` | ≤ 200/locale |
| `altText` | I18nString | ✔ | — | wajib demi WCAG |
| `mimeType` | String | ✔ | — | enum: `image/webp`, `image/jpeg`, `image/png` |
| `size` | Number | ✔ | — | ≤ 5 MB |
| `width`/`height` | Number | ✔ | — | mencegah layout shift (CLS) |
| `order` | Number | ✔ | `0` | — |
| `uploadedBy` | ObjectId | ✔ | — | ref `users` |

**Index:** `{ placeId: 1, order: 1 }` · `{ objectKey: 1 }` unique
**Catatan:** URL publik **digenerate runtime** dari `objectKey` + base URL di settings — migrasi bucket/domain tanpa update massal.

### 3.7 `reviews` — dummy ter-seed

**Tujuan:** ulasan realistis untuk memperkaya halaman detail (rilis awal: hasil seeding, bukan input publik).

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `placeId` | ObjectId | ✔ | — | ref `tourist_places` |
| `reviewer` | Object emb. | ✔ | — | `{ name, country, avatarKey? }` — persona ter-seed, **bukan** ref `users` |
| `rating` | Number | ✔ | — | integer 1–5 |
| `comment` | I18nString | ✔ | — | 10–1000/locale |
| `visitDate` | Date | ✖ | `null` | ≤ hari ini |
| `isSeeded` | Boolean | ✔ | `true` | penanda asal data |

**Index:** `{ placeId: 1, createdAt: -1 }`
**Alasan reviewer embedded:** persona dummy tidak butuh identitas terpusat; jika fase 2 membuka review publik, cukup tambahkan `userId` opsional — skema kompatibel ke depan.

### 3.8 `statistics`

**Tujuan:** agregat time-series untuk dashboard admin. Pola *bucket harian* (satu dokumen per entitas per hari, update `$inc`).

| Field | Tipe | Req | Default |
|---|---|---|---|
| `type` | String | ✔ | enum: `place_view_daily`, `site_daily` |
| `placeId` | ObjectId | kondisional | wajib bila `place_view_daily` |
| `date` | Date | ✔ | normalisasi 00:00 UTC |
| `views` | Number | ✔ | `0` |
| `uniqueVisitors` | Number | ✖ | `0` |
| `searches` | Number | ✖ | `0` (site_daily) |
| `langViews` | Object | ✖ | `{id:0,en:0}` |

**Index:** `{ type: 1, placeId: 1, date: 1 }` unique · `{ date: 1 }`

### 3.9 `settings`

**Tujuan:** konfigurasi key-value bilingual-aware.

| Field | Tipe | Req | Default |
|---|---|---|---|
| `key` | String | ✔ | unik — `site.name`, `site.tagline` (I18nString), `seo.defaultTitle`, `contact.email`, `social.instagram`, `media.baseUrl`, `feature.geolocationRoute`, ... |
| `value` | Mixed | ✔ | sesuai key |
| `group` | String | ✔ | `"general"` — enum: `general`, `seo`, `contact`, `social`, `media`, `feature` |
| `isPublic` | Boolean | ✔ | `false` — hanya `true` diekspos ke endpoint publik |
| `updatedBy` | ObjectId | ✖ | `null` |

**Index:** `{ key: 1 }` unique · `{ group: 1 }`

### 3.10 `static_pages`

**Tujuan:** konten halaman statis terkelola (About Indonesia, About Destinesia, Privacy Policy, Terms of Service) — bilingual, dapat diedit tanpa deploy.

| Field | Tipe | Req | Default |
|---|---|---|---|
| `slug` | String | ✔ | unik: `about-indonesia`, `about-destinesia`, `privacy-policy`, `terms-of-service` |
| `title` | I18nString | ✔ | — |
| `content` | I18nString | ✔ | Markdown per locale |
| `heroImage` | Object | ✖ | `null` |
| `seo` | Object | ✖ | `{}` |
| `isPublished` | Boolean | ✔ | `true` |
| `updatedBy` | ObjectId | ✔ | — |

**Index:** `{ slug: 1 }` unique

### 3.11 `travel_tips`

**Tujuan:** artikel tips perjalanan (konten editorial bilingual).

| Field | Tipe | Req | Default |
|---|---|---|---|
| `title` | I18nString | ✔ | 5–150/locale |
| `slug` | String | ✔ | unik |
| `excerpt` | I18nString | ✔ | ≤ 250/locale |
| `content` | I18nString | ✔ | Markdown per locale |
| `coverImage` | Object | ✔ | `{ objectKey, alt: I18nString }` |
| `topics` | [String] | ✖ | `[]` — mis. `budget`, `safety`, `etiquette`, `packing` |
| `relatedPlaceIds` | [ObjectId] | ✖ | `[]` — ref `tourist_places` |
| `status` | String | ✔ | `"draft"` — enum: `draft`, `published`, `archived` |
| `publishedAt` | Date | ✖ | `null` |
| `createdBy`/`updatedBy` | ObjectId | ✔ | — |

**Index:** `{ slug: 1 }` unique · `{ status: 1, publishedAt: -1 }` · text bilingual pada judul/excerpt

### 3.12 `faqs`

| Field | Tipe | Req | Default |
|---|---|---|---|
| `key` | String | ✔ | unik (kunci idempotensi seed) |
| `question` | I18nString | ✔ | — |
| `answer` | I18nString | ✔ | — |
| `group` | String | ✔ | `"general"` — enum: `general`, `destinations`, `website` |
| `order` | Number | ✔ | `0` |
| `isPublished` | Boolean | ✔ | `true` |

**Index:** `{ key: 1 }` unique · `{ isPublished: 1, group: 1, order: 1 }`

### 3.13 `contact_messages`

**Tujuan:** pesan dari halaman Contact (satu-satunya input publik yang persisten).

| Field | Tipe | Req | Default | Validasi |
|---|---|---|---|---|
| `name` | String | ✔ | — | 3–100 |
| `email` | String | ✔ | — | email valid |
| `subject` | String | ✔ | — | 5–150 |
| `message` | String | ✔ | — | 10–3000 |
| `locale` | String | ✔ | `"id"` | enum: `id`, `en` |
| `status` | String | ✔ | `"new"` | enum: `new`, `read`, `resolved`, `spam` |
| `handledBy` | ObjectId | ✖ | `null` | ref `users` |
| `meta` | Object | ✖ | `{}` | `{ ipHash, userAgent }` — IP di-hash (privasi) |

**Index:** `{ status: 1, createdAt: -1 }` · TTL opsional untuk `spam` (90 hari)

### 3.14 `activity_logs`

**Tujuan:** audit trail (NFR-08).
Fields: `userId` (ref, ✔) · `action` (enum `create|update|delete|publish|login|upload`) · `resource` (nama collection) · `resourceId` (ObjectId, ✖) · `meta` (ringkasan diff) · `createdAt`.
**Index:** `{ userId: 1, createdAt: -1 }` · `{ resource: 1, resourceId: 1 }` · TTL 180 hari.

### 3.15 `refresh_tokens`

**Tujuan:** sesi admin yang dapat dicabut.
Fields: `userId` (ref) · `tokenHash` (unik) · `userAgent` · `ipHash` · `expiresAt` (**TTL index** — auto-purge) · `createdAt`.

### 3.16 Desain Bucket MinIO

Bucket `destinesia` — struktur prefix deterministik:

```
places/{slug}/thumb.webp
places/{slug}/gallery-{n}.webp
provinces/{slug}.webp
categories/{slug}.webp
pages/{slug}/hero.webp
tips/{slug}/cover.webp
avatars/{userId}.webp
```

Akses baca publik via base URL dari settings; tulis hanya oleh API dengan kredensial khusus (least privilege).

---

## Tahap 4 — Relasi Data

```mermaid
erDiagram
    PROVINCES ||--o{ TOURIST_PLACES : "memiliki"
    CATEGORIES ||--o{ TOURIST_PLACES : "mengklasifikasi"
    FACILITIES }o--o{ TOURIST_PLACES : "tersedia di"
    TOURIST_PLACES ||--o{ GALLERIES : "memiliki foto"
    TOURIST_PLACES ||--o{ REVIEWS : "memiliki ulasan (seeded)"
    TOURIST_PLACES ||--o{ STATISTICS : "dicatat viewnya"
    TOURIST_PLACES }o--o{ TRAVEL_TIPS : "terkait"
    USERS ||--o{ TOURIST_PLACES : "mengelola"
    USERS ||--o{ ACTIVITY_LOGS : "melakukan"
    USERS ||--o{ REFRESH_TOKENS : "memiliki sesi"
    USERS ||--o{ CONTACT_MESSAGES : "menangani"
    USERS ||--o{ STATIC_PAGES : "menyunting"
    USERS ||--o{ TRAVEL_TIPS : "menulis"
```

| Relasi | Jenis | Implementasi | Alasan |
|---|---|---|---|
| `provinces` → `tourist_places` | One-to-Many | Reference `provinceId` | Puluhan–ratusan destinasi per provinsi; nama bilingual bisa direvisi — reference menghindari update massal |
| `categories` → `tourist_places` | One-to-Many | Reference `categoryId` | Taksonomi harus konsisten global |
| `tourist_places` ↔ `facilities` | **Many-to-Many** | Array reference `facilityIds` | Bounded (≤ ~15 per destinasi); junction collection = over-engineering |
| `tourist_places` → `galleries` | One-to-Many | Reference `placeId` | Unbounded + list view tak membutuhkannya |
| `tourist_places` → `reviews` | One-to-Many | Reference `placeId` | Unbounded; dipaginasi terpisah |
| `tourist_places` → `statistics` | One-to-Many | Reference + bucket harian | Time-series; `$inc` atomik, murah |
| `tourist_places` ↔ `travel_tips` | **Many-to-Many** | Array reference `relatedPlaceIds` di tips | Arah kepemilikan di konten editorial; bounded |
| `users` → koleksi konten | One-to-Many | Reference `createdBy/updatedBy/handledBy` | Jejak akuntabilitas tanpa duplikasi profil |
| `users` → `refresh_tokens`, `activity_logs` | One-to-Many | Reference + TTL | Sesi multi-perangkat & audit dengan retensi otomatis |
| Data internal destinasi (tiket, jam, kontak, sosial media, SEO, reviewer persona) | One-to-One | **Embedded** | Bounded, eksklusif milik induknya, selalu dibaca bersama — menghindari `$lookup` tak perlu |

**Prinsip:** *embed untuk data bounded yang selalu diakses bersama; reference untuk data unbounded, dirujuk banyak pihak, atau sering berubah mandiri.*
