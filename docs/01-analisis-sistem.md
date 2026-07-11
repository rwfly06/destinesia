# 📘 Destinesia — Tahap 1 & 2: Analisis Sistem dan Analisis Data

> **Destinesia** — *"Discover Every Destination Across Indonesia."*
> Portal Informasi Wisata Indonesia — MongoDB · ExpressJS · Swagger · Next.js · MinIO · Docker · GitHub Codespaces

---

## ⚖️ Keputusan Arsitektur Utama (Ringkasan Delta Revisi)

| # | Perubahan | Keputusan & Alasan Teknis |
|---|---|---|
| D1 | Nama & identitas → **Destinesia** | Diterapkan ke seluruh dokumen, settings (`site.name`, `site.tagline`), dan bucket MinIO (`destinesia`) |
| D2 | **Tanpa transaksi apa pun** | Tidak ada booking/pembayaran/iklan/promosi berbayar; tidak ada collection bersifat finansial |
| D3 | **Tanpa registrasi publik** | Aktor: **Visitor (tanpa login)** dan **Admin**. `users` khusus akun admin. Rating & jumlah review = **data dummy ter-seed** |
| D4 | Favorit → **localStorage (client-side)** | Visitor tidak login; "My List" disimpan di browser. Skema siap menambah collection `favorites` bila akun publik dibuka (fase 2) |
| D5 | **Bilingual penuh (id/en)** | Pola **objek i18n ternested**: `name: { id, en }` — menghindari tabrakan dengan foreign key (`categoryId`), mudah diproyeksikan per-locale, extensible ke bahasa ketiga tanpa migrasi |
| D6 | **"Hidden Gem" = flag, bukan kategori** | Atribut ortogonal terhadap taksonomi (pantai bisa sekaligus hidden gem) → `isHiddenGem: Boolean` + tag |
| D7 | Halaman konten baru | 4 collection tambahan: `static_pages`, `travel_tips`, `faqs`, `contact_messages` — bilingual & dikelola admin |
| D8 | Lokasi = fitur utama | GeoJSON + index `2dsphere`, endpoint marker peta, Geolocation API opsional |

---

## Tahap 1 — Analisis Sistem

### 1.1 Latar Belakang

Indonesia memiliki 38 provinsi dengan ribuan destinasi alam, budaya, sejarah, religi, dan kuliner. Namun informasi wisata tersebar di blog, media sosial, dan situs daerah yang tidak konsisten, jarang bilingual, dan sering kehilangan data esensial (koordinat akurat, jam buka, tiket, status operasional). Wisatawan mancanegara kesulitan karena mayoritas konten hanya berbahasa Indonesia; destinasi *hidden gem* nyaris tak terdokumentasi.

**Destinesia** hadir sebagai portal informasi wisata Indonesia yang **lengkap, bilingual, akurat secara geografis, dan netral** — murni media eksplorasi dan informasi: bukan marketplace, bukan platform reservasi, tanpa transaksi, tanpa iklan, tanpa promosi berbayar. Semua destinasi ditampilkan setara berdasarkan data yang tersedia.

### 1.2 Permasalahan yang Ingin Diselesaikan

| # | Permasalahan |
|---|---|
| P1 | Informasi destinasi tersebar, tidak terstandarisasi, dan sering usang |
| P2 | Minim konten bilingual — wisatawan mancanegara tidak terlayani |
| P3 | Data lokasi tidak presisi (tanpa koordinat/peta), menyulitkan navigasi |
| P4 | Destinasi non-populer (hidden gem, desa wisata, ekowisata) tidak terekspos |
| P5 | Tidak ada pencarian terpusat berdasarkan lokasi, kategori, dan kata kunci |
| P6 | Portal wisata yang ada sering bercampur iklan/promosi sehingga tidak netral |
| P7 | Pengelola data tidak punya alat kurasi konten yang terstruktur dan auditable |

### 1.3 Tujuan Sistem

Memungkinkan pengguna untuk: menemukan destinasi baru · mencari berdasarkan lokasi (provinsi/kabupaten/terdekat) · mencari berdasarkan kategori · mengenal budaya Indonesia · melihat informasi destinasi yang lengkap dan bilingual · menjelajahi galeri foto (lightbox) · mengetahui lokasi akurat (koordinat + peta interaktif + marker) · membuka lokasi langsung di Google Maps · memperoleh referensi terpercaya sebelum berkunjung.

### 1.4 Manfaat Sistem

- **Wisatawan lokal & mancanegara** — satu sumber referensi lengkap dua bahasa, perencanaan kunjungan lebih mudah.
- **Pelajar/mahasiswa/peneliti** — dataset destinasi terstruktur (kategori, wilayah, koordinat) sebagai bahan studi.
- **Fotografer/travel blogger/backpacker** — penemuan hidden gem dan informasi teknis kunjungan.
- **Publik luas** — promosi kekayaan alam & budaya Indonesia secara netral dan gratis.
- **Pengembang** — portofolio full-stack profesional (NoSQL design, i18n, geospasial, object storage, container).

### 1.5 Ruang Lingkup

**In-scope:** katalog ≥ 380 destinasi di 38 provinsi · konten bilingual (id/en) dengan pergantian bahasa tanpa refresh · pencarian, filter, sorting, pagination · peta interaktif (marker, cluster, koordinat, wilayah administrasi) · tombol "Open in Google Maps" · estimasi rute via Geolocation API (opsional, seizin pengguna) · galeri foto MinIO dengan lightbox · halaman konten (About Indonesia, About Destinesia, Travel Tips, FAQ, Privacy, Terms, Contact) · dashboard admin (CRUD destinasi/provinsi/kategori/galeri/fasilitas/admin, upload MinIO, statistik data) · dokumentasi Swagger.

**Out-of-scope (eksplisit):** transaksi dalam bentuk apa pun · pembayaran · booking hotel/tiket · penjualan produk · endorse/promosi berbayar · iklan · registrasi & login pengguna publik (fase 2) · aplikasi mobile native.

### 1.6 Asumsi Sistem

1. Seluruh konten diinput dan dikurasi **admin**; tidak ada user-generated content publik pada rilis awal.
2. Rating, jumlah review, dan estimasi pengunjung adalah **data dummy realistis** hasil seeding.
3. Satu destinasi memiliki **satu kategori utama** + banyak tag; atribut lintas-kategori (hidden gem) berupa flag.
4. Dua bahasa (id/en); struktur data siap ditambah bahasa lain tanpa migrasi.
5. Gambar hanya di MinIO; database menyimpan `objectKey` + metadata.
6. Peta memakai Leaflet + OpenStreetMap (bebas biaya API); Google Maps hanya untuk deep-link eksternal.
7. Seluruh stack berjalan via Docker Compose; development di GitHub Codespaces.

### 1.7 Kebutuhan Fungsional

| Kode | Kebutuhan | Aktor |
|---|---|---|
| FR-01 | Melihat beranda: destinasi unggulan, hidden gem, kategori, provinsi, statistik ringkas | Visitor |
| FR-02 | Menjelajah daftar destinasi dengan pagination & sorting (terbaru, rating, populer, A–Z) | Visitor |
| FR-03 | Pencarian full-text bilingual (nama, deskripsi, tag) | Visitor |
| FR-04 | Filter: provinsi, kabupaten/kota, kategori, fasilitas, rentang harga tiket, rating, hidden gem, status operasional | Visitor |
| FR-05 | Melihat detail destinasi lengkap (semua atribut, bilingual) | Visitor |
| FR-06 | Melihat galeri foto dan memperbesar via lightbox | Visitor |
| FR-07 | Melihat peta interaktif per destinasi dan peta nasional (marker + cluster) | Visitor |
| FR-08 | Membuka lokasi di Google Maps (deep-link) | Visitor |
| FR-09 | (Opsional) Estimasi rute dari posisi pengguna via Geolocation API dengan izin eksplisit | Visitor |
| FR-10 | Mengganti bahasa id ⇄ en kapan saja **tanpa refresh halaman** | Visitor |
| FR-11 | Menyimpan destinasi ke "My List" berbasis localStorage (tanpa login) | Visitor |
| FR-12 | Membaca Travel Tips, FAQ, About Indonesia, About Destinesia, Privacy, Terms | Visitor |
| FR-13 | Mengirim pesan melalui halaman Contact | Visitor |
| FR-14 | Login/logout admin (JWT + refresh token) | Admin |
| FR-15 | CRUD destinasi (draft → published → archived) termasuk konten bilingual | Admin |
| FR-16 | Upload thumbnail & galeri ke MinIO; kelola urutan, caption, alt-text | Admin |
| FR-17 | CRUD provinsi, kategori, fasilitas (bilingual) | Admin |
| FR-18 | CRUD konten: travel tips, FAQ, static pages (bilingual) | Admin |
| FR-19 | CRUD akun admin (khusus super admin) | Super Admin |
| FR-20 | Melihat statistik data: jumlah destinasi per provinsi/kategori, destinasi terpopuler, tren view | Admin |
| FR-21 | Membaca & menindaklanjuti pesan kontak | Admin |
| FR-22 | Mengelola settings situs (identitas, SEO default, kontak resmi, sosial media) | Admin |
| FR-23 | Sistem mencatat view per destinasi & per halaman secara agregat harian | Sistem |
| FR-24 | Sistem mencatat log aktivitas admin (audit trail) | Sistem |

### 1.8 Kebutuhan Non-Fungsional

| Kode | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Performa | p95 API < 300 ms; gambar WebP + lazy-load; ISR/SSG Next.js; Lighthouse Performance ≥ 90 |
| NFR-02 | Keamanan | Hash bcrypt; JWT pendek + refresh token revocable; rate limiting; helmet; validasi & sanitasi input (anti NoSQL injection); CORS ketat; upload divalidasi; least-privilege MinIO |
| NFR-03 | Aksesibilitas | **WCAG 2.1 AA**: kontras, navigasi keyboard, alt-text seluruh gambar, ARIA pada lightbox/peta |
| NFR-04 | SEO | SSR/SSG, slug URL, meta bilingual, `hreflang` id/en, sitemap.xml, robots.txt, JSON-LD `TouristAttraction`, Open Graph |
| NFR-05 | i18n | UI string via locale files; konten dari field bilingual; ganti bahasa client-side tanpa full reload |
| NFR-06 | Skalabilitas | API stateless; media di object storage; index & pagination |
| NFR-07 | Maintainability | Clean architecture berlapis; komponen reusable; Swagger sinkron; seed idempotent |
| NFR-08 | Auditabilitas | Seluruh mutasi admin tercatat di `activity_logs` |
| NFR-09 | Portabilitas | `docker compose up` menjalankan seluruh stack tanpa setup manual |
| NFR-10 | Responsivitas | Mobile-first hingga desktop lebar; peta & galeri adaptif |

### 1.9 Aktor & Hak Akses

| Aktor | Deskripsi | Hak Akses |
|---|---|---|
| **Visitor** | Semua target pengguna (wisatawan lokal/mancanegara, pelajar, mahasiswa, keluarga, backpacker, fotografer, travel blogger, peneliti) — tanpa login | Membaca seluruh konten publik, mencari, memfilter, peta, galeri, ganti bahasa, My List lokal, kirim pesan kontak |
| **Admin** | Pengelola konten | Login dashboard; CRUD destinasi, provinsi, kategori, fasilitas, galeri, travel tips, FAQ, static pages; upload MinIO; statistik; pesan kontak; settings |
| **Super Admin** | Pemilik sistem | Semua hak Admin + CRUD akun admin + log aktivitas |
| **Sistem** | Proses otomatis | Agregasi view harian, audit trail, purge token kedaluwarsa |

### 1.10 Use Case List

**Eksplorasi (Visitor):** UC-01 Lihat beranda · UC-02 Jelajah daftar destinasi · UC-03 Cari destinasi · UC-04 Filter & sortir · UC-05 Lihat detail destinasi · UC-06 Lihat galeri + lightbox · UC-07 Lihat peta destinasi · UC-08 Lihat peta interaktif nasional · UC-09 Buka Google Maps · UC-10 Estimasi rute (opsional) · UC-11 Ganti bahasa · UC-12 Kelola My List (localStorage) · UC-13 Jelajah per provinsi · UC-14 Jelajah per kategori

**Konten (Visitor):** UC-15 Baca Travel Tips · UC-16 Baca FAQ · UC-17 Baca About Indonesia / About Destinesia · UC-18 Baca Privacy/Terms · UC-19 Kirim pesan kontak

**Pengelolaan (Admin):** UC-20 Login/logout · UC-21 CRUD destinasi · UC-22 Kelola galeri & upload MinIO · UC-23 CRUD provinsi · UC-24 CRUD kategori · UC-25 CRUD fasilitas · UC-26 CRUD travel tips/FAQ/static pages · UC-27 Lihat statistik · UC-28 Kelola pesan kontak · UC-29 Kelola settings

**Administrasi (Super Admin):** UC-30 CRUD admin · UC-31 Lihat log aktivitas

### 1.11 User Story (Representatif)

- **US-01 (Wisatawan mancanegara):** *As a foreign traveler, I want to switch the site to English instantly, so I can understand every destination's details without translation tools.*
- **US-02 (Backpacker):** *Sebagai backpacker, saya ingin memfilter destinasi ber-tag hidden gem dengan tiket di bawah Rp20.000, agar menemukan tempat unik sesuai bujet.*
- **US-03 (Keluarga):** *Sebagai orang tua, saya ingin melihat fasilitas (toilet, parkir, mushola) dan jam buka sebelum berangkat, agar kunjungan bersama anak berjalan lancar.*
- **US-04 (Fotografer):** *Sebagai fotografer, saya ingin melihat galeri resolusi baik dan koordinat presisi, agar bisa merencanakan golden hour di lokasi.*
- **US-05 (Peneliti):** *Sebagai peneliti, saya ingin menelusuri destinasi per kategori dan wilayah administrasi, agar dapat memetakan sebaran pariwisata daerah.*
- **US-06 (Visitor):** *Sebagai pengunjung, saya ingin membuka lokasi destinasi langsung di Google Maps, agar navigasi memakai aplikasi yang sudah saya kenal.*
- **US-07 (Admin):** *Sebagai admin, saya ingin mengisi konten Indonesia dan Inggris dalam satu form destinasi, agar kedua versi selalu sinkron.*
- **US-08 (Super Admin):** *Sebagai super admin, saya ingin menambah/menonaktifkan akun admin, agar pengelolaan konten tetap terkendali dan auditable.*

### 1.12 Activity Flow (Naratif)

**A. Eksplorasi & navigasi lokasi (Visitor):** Visitor membuka beranda (bahasa terdeteksi dari preferensi browser, dapat diganti kapan pun tanpa reload) → memilih kategori atau mengetik kata kunci → sistem menampilkan hasil terfilter dengan kartu bilingual → visitor membuka detail destinasi → sistem menaikkan counter view (agregat harian), memuat galeri dari MinIO, merender peta dengan marker koordinat → visitor menekan "Open in Google Maps" untuk navigasi, atau mengizinkan Geolocation untuk estimasi rute → visitor menyimpan destinasi ke My List (localStorage).

**B. Pengelolaan destinasi (Admin):** Admin login → dashboard → "Tambah Destinasi" → mengisi form bilingual (nama, deskripsi, sejarah id/en), memilih provinsi/kategori/fasilitas, mengisi alamat + kecamatan + kode pos, menempatkan pin koordinat di peta mini, mengisi tiket & jam operasional & kontak & sosial media → mengunggah thumbnail dan ≥ 5 foto galeri (API menyimpan ke MinIO, mengembalikan objectKey) → sistem membuat slug unik dan menyimpan sebagai `draft` → admin preview kedua bahasa → publish → destinasi tampil di portal & peta nasional → aksi tercatat di `activity_logs`.

**C. Pesan kontak:** Visitor mengisi form Contact (nama, email, subjek, pesan) → validasi + rate limit + honeypot anti-spam → tersimpan sebagai `new` → admin membaca di dashboard → menandai `read`/`resolved`.

### 1.13 Alur Bisnis Aplikasi (End-to-End)

1. **Inisialisasi:** seeding 38 provinsi, 16 kategori, fasilitas, akun super admin, ±380 destinasi bilingual + gambar ke MinIO, review dummy, statistik awal, settings, konten statis.
2. **Kurasi:** admin menambah/memutakhirkan destinasi (siklus `draft → published → archived`), memperbarui status operasional.
3. **Konsumsi publik:** visitor mengeksplorasi via pencarian/kategori/provinsi/peta dalam bahasa pilihannya; setiap view teragregasi harian.
4. **Umpan balik:** visitor mengirim pertanyaan/koreksi via Contact; admin menindaklanjuti dan memperbaiki data.
5. **Analitik:** admin memantau statistik untuk prioritas kurasi.
6. **Tata kelola:** super admin mengelola akun admin; seluruh mutasi ter-audit; settings mengendalikan identitas & SEO situs.

---

## Tahap 2 — Analisis Data

| Kelompok | Data | Alasan Diperlukan |
|---|---|---|
| **Master Data** | Provinsi (38), Kategori (16), Fasilitas, Destinasi Wisata, Akun Admin | Entitas inti & referensi seluruh fitur; berubah jarang, menjadi sumber kebenaran katalog |
| **Transaksi** *(transaksi data, bukan finansial)* | Pesan kontak, log aktivitas admin, agregat view harian, review dummy ter-seed | Data yang tumbuh dari interaksi/waktu; dipisahkan dari master demi performa & retensi |
| **Konfigurasi** | Settings (identitas situs, tagline, SEO default, kontak resmi, sosial media, feature flags) | Perubahan perilaku/branding tanpa redeploy |
| **Media** | Thumbnail, galeri destinasi, gambar provinsi/kategori/konten (object MinIO + metadata) | File biner tidak layak di MongoDB; metadata dibutuhkan untuk lightbox, SEO, aksesibilitas |
| **Metadata** | Slug, tag, status publikasi & operasional, flag (featured, hidden gem), counter denormalisasi (`ratingAvg`, `reviewCount`, `viewCount`), data SEO bilingual, timestamps, jejak `createdBy/updatedBy` | Menopang SEO, audit, sorting cepat tanpa agregasi mahal, dan kurasi konten |

**Keputusan denormalisasi:** `ratingAvg`, `reviewCount`, `viewCount`, `placeCount` disimpan langsung di dokumen terkait karena beban kerja didominasi baca (read-heavy). Konsistensi dijaga saat seeding dan setiap mutasi data terkait.
