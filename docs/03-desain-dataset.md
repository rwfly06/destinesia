# 📘 Destinesia — Tahap 5: Desain Dataset

## 5.1 Cakupan & Distribusi

- **38 provinsi × ≥ 10 destinasi = ≥ 380 destinasi**, gabungan destinasi terkenal **dan** non-populer (kuota ± 30% `isHiddenGem: true` per provinsi).
- **Matriks distribusi kategori per provinsi** (pedoman, disesuaikan karakter daerah): setiap provinsi wajib mencakup ≥ 7 kategori berbeda. Contoh: Jawa Tengah dominan sejarah/budaya/religi (Borobudur, Lawang Sewu, Sam Poo Kong, Dieng); NTT dominan alam/pulau/danau (Kelimutu, Komodo); Sumatera Barat kuat kuliner/budaya/danau (Maninjau, Pagaruyung); Papua Pegunungan menonjolkan ekowisata & desa wisata.
- **Master pendukung:** 16 kategori · 18 fasilitas · ±40 tag netral-bahasa · 2 akun admin · ±1.900 review dummy (3–8/destinasi, persona lokal & mancanegara) · statistik view 90 hari terakhir · 4 static pages · ±12 travel tips · ±15 FAQ.
- **Media:** 1 thumbnail + ≥ 5 galeri per destinasi ≈ **≥ 2.280 gambar WebP** di MinIO.

## 5.2 Konvensi Konsistensi (Bilingual & Geospasial)

| Aspek | Aturan |
|---|---|
| Nama | `name.id` resmi Indonesia ("Danau Toba"), `name.en` bentuk internasional ("Lake Toba"); nama diri tidak dipaksakan diterjemahkan ("Malioboro" tetap) |
| Slug | Satu slug global berbasis nama paling dikenal + disambiguasi daerah: `lake-toba`, `kelingking-beach-nusa-penida`, `benteng-rotterdam-makassar` |
| Terjemahan | `description.en`/`history.en` ditulis manusiawi (bukan mesin mentah); panjang ±90–110% versi Indonesia; istilah budaya dipertahankan + glos singkat (mis. "*pendopo* (open pavilion)") |
| Koordinat | `[lng, lat]` presisi 4–6 desimal, tervalidasi dalam bounding box Indonesia dan dalam provinsi yang benar |
| Google Maps URL | Digenerate deterministik: `https://maps.google.com/?q={lat},{lng}` |
| Harga | IDR integer; gratis = `price: 0` dengan label `{id:"Gratis",en:"Free"}` |
| Jam | Selalu 7 entri (day 0–6, 0 = Minggu); 24 jam = `00:00–23:59`; hari libur = `isClosed: true` |
| Status | Seeding: ±95% `open`, sisanya variasi `temporarily_closed`/`under_renovation` agar realistis |
| Rating dummy | Diturunkan dari review ter-seed (distribusi condong 3–5), lalu diagregasi ke `ratingAvg`/`reviewCount` — bukan diketik manual |
| Object key | Deterministik dari slug (`places/{slug}/thumb.webp`) — seeding ulang tidak menghasilkan orphan |
| Timestamp | `createdAt` acak 12 bulan terakhir; `updatedAt ≥ createdAt` |

## 5.3 Format Entri Dataset Sumber

Satu file JSON per provinsi di `seed/data/places/{slug-provinsi}.json`, berisi array entri seperti:

```json
{
  "name": { "id": "Danau Kelimutu", "en": "Lake Kelimutu" },
  "slug": "lake-kelimutu-ende",
  "category": "danau",
  "province": "nusa-tenggara-timur",
  "regency": "Kabupaten Ende",
  "district": "Kelimutu",
  "address": "Desa Pemo, Kec. Kelimutu, Kab. Ende, NTT",
  "postalCode": "86372",
  "lat": -8.7677,
  "lng": 121.8144,
  "shortDescription": { "id": "...", "en": "..." },
  "description": { "id": "...", "en": "..." },
  "history": { "id": "...", "en": "..." },
  "tags": ["crater lake", "sunrise", "geology"],
  "facilities": ["parkir", "toilet", "warung", "pemandu"],
  "ticketPrices": [
    { "label": { "id": "Domestik", "en": "Domestic" }, "price": 20000 },
    { "label": { "id": "Mancanegara", "en": "International" }, "price": 150000 }
  ],
  "openingHours": { "default": { "open": "05:00", "close": "17:00" } },
  "contact": { "phone": "+62381123456" },
  "website": null,
  "socialMedia": { "instagram": "https://instagram.com/btn.kelimutu" },
  "operationalStatus": "open",
  "estimatedVisitorsPerYear": 90000,
  "isFeatured": true,
  "isHiddenGem": false
}
```

Referensi implementasi: `seed/data/places/bali.json` dan `seed/data/places/daerah-istimewa-yogyakarta.json` (file template dengan entri lengkap).

## 5.4 Strategi Pembuatan & Seeding

1. **Struktur sumber di repo:** `seed/data/provinces.json`, `categories.json`, `facilities.json`, `faqs.json`, `settings.json`, dan `places/{slug-provinsi}.json` (38 file, ≥ 10 entri/file) — mudah direview & di-diff di GitHub, kolaboratif per provinsi.
2. **Pipeline seeder bertingkat (urutan dependensi):** indexes → provinces → categories → facilities → users(admin) → settings → faqs → tourist_places → (M3: galleries + media + reviews + statistics) → agregasi counter. Resolusi slug → `_id` via lookup map di memori.
3. **Idempotent:** `upsert` berbasis `slug`/`key`/`email`; `npm run seed` aman diulang tanpa duplikasi.
4. **Validasi pra-insert:** validasi di script (kelengkapan bilingual, koordinat dalam bounding box, referensi resolve) + `$jsonSchema` di database (dua lapis, M1); entri gagal dilaporkan per file & slug.
5. **Media (M3):** gambar placeholder berlisensi bebas (deterministik per slug), konversi WebP + resize (thumb 800px, galeri 1600px, simpan `width/height`), upload ke MinIO, tulis metadata `galleries` dengan `altText` bilingual.
6. **Dummy realistis (M3):** `@faker-js/faker` locale `id_ID` + `en` untuk persona reviewer, tanggal kunjungan musiman (puncak Juni–Agustus, Desember).
7. **Pasca-seed:** agregasi `ratingAvg`, `reviewCount`, `placeCount`; laporan integritas (destinasi tanpa galeri lengkap, referensi tak resolve, locale kosong) harus **nol** sebelum dinyatakan sukses.

## 5.5 Status Implementasi

| Item | Status |
|---|---|
| Master data 38 provinsi (BPS code, pulau, ibu kota, centroid, deskripsi bilingual) | ✅ `seed/data/provinces.json` |
| 16 kategori bilingual | ✅ `seed/data/categories.json` |
| 18 fasilitas bilingual | ✅ `seed/data/facilities.json` |
| Settings & FAQ awal | ✅ `seed/data/settings.json`, `faqs.json` |
| Template destinasi (pola baku) | ✅ Bali (3), DIY (2) |
| Dataset penuh 38 × ≥10 destinasi | 🔜 Milestone M3 |
| Media ke MinIO + galleries + reviews + statistics | 🔜 Milestone M3 |
