import 'dotenv/config';
import path from 'node:path';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

/* ============================================================
 * Destinesia Seeder — idempotent (upsert berbasis slug/key/email)
 * Urutan: indexes → provinces → categories → facilities → admin
 *         → settings → faqs → tourist_places → recompute counts
 * ============================================================ */

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const MONGO_URI =
  process.env.MONGO_URI ??
  'mongodb://destinesia:destinesia_dev@localhost:27017/destinesia?authSource=admin';

const loadJson = (...segments) =>
  JSON.parse(readFileSync(path.join(DATA_DIR, ...segments), 'utf8'));
const now = () => new Date();

// Bounding box Indonesia (toleran) untuk validasi koordinat
const ID_BOUNDS = { lngMin: 94, lngMax: 142, latMin: -12, latMax: 7 };

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('provinces').createIndex({ slug: 1 }, { unique: true }),
    db.collection('provinces').createIndex({ code: 1 }, { unique: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('facilities').createIndex({ slug: 1 }, { unique: true }),
    db.collection('settings').createIndex({ key: 1 }, { unique: true }),
    db.collection('faqs').createIndex({ key: 1 }, { unique: true }),
    db.collection('tourist_places').createIndex({ slug: 1 }, { unique: true }),
    db.collection('tourist_places').createIndex({ location: '2dsphere' }),
    db.collection('tourist_places').createIndex({ status: 1, provinceId: 1 }),
    db.collection('tourist_places').createIndex({ status: 1, categoryId: 1 }),
    db.collection('tourist_places').createIndex({ status: 1, ratingAvg: -1 }),
    db.collection('tourist_places').createIndex(
      {
        'name.id': 'text',
        'name.en': 'text',
        'shortDescription.id': 'text',
        'shortDescription.en': 'text',
        tags: 'text',
      },
      { name: 'places_text_search', default_language: 'none' }
    ),
  ]);
  console.log('[seed] Index dipastikan tersedia');
}

/** Upsert generik berbasis field kunci unik. */
async function upsertMany(collection, docs, keyField = 'slug', onInsert = {}) {
  let inserted = 0;
  let updated = 0;
  for (const doc of docs) {
    const res = await collection.updateOne(
      { [keyField]: doc[keyField] },
      {
        $set: { ...doc, updatedAt: now() },
        $setOnInsert: { createdAt: now(), ...onInsert },
      },
      { upsert: true }
    );
    if (res.upsertedCount) inserted += 1;
    else updated += 1;
  }
  return { inserted, updated };
}

async function seedProvinces(db) {
  const docs = loadJson('provinces.json').map((p) => ({
    ...p,
    centroid: { type: 'Point', coordinates: p.centroid },
    image: null,
  }));
  const r = await upsertMany(db.collection('provinces'), docs, 'slug', { placeCount: 0 });
  console.log(`[seed] provinces: +${r.inserted} baru, ${r.updated} diperbarui (total ${docs.length})`);
}

async function seedCategories(db) {
  const docs = loadJson('categories.json').map((c) => ({ ...c, image: null, isActive: true }));
  const r = await upsertMany(db.collection('categories'), docs, 'slug', { placeCount: 0 });
  console.log(`[seed] categories: +${r.inserted} baru, ${r.updated} diperbarui (total ${docs.length})`);
}

async function seedFacilities(db) {
  const docs = loadJson('facilities.json').map((f) => ({ ...f, isActive: true }));
  const r = await upsertMany(db.collection('facilities'), docs, 'slug');
  console.log(`[seed] facilities: +${r.inserted} baru, ${r.updated} diperbarui (total ${docs.length})`);
}

async function seedAdmin(db) {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@destinesia.id').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'Destinesia#2026';
  const name = process.env.SEED_ADMIN_NAME ?? 'Super Admin';
  const passwordHash = await bcrypt.hash(password, 10);

  await db.collection('users').updateOne(
    { email },
    {
      $set: { name, email, role: 'super_admin', isActive: true, avatar: null, updatedAt: now() },
      // passwordHash hanya saat insert — agar password yang sudah diganti tidak tertimpa
      $setOnInsert: { passwordHash, lastLoginAt: null, createdAt: now() },
    },
    { upsert: true }
  );
  console.log(`[seed] users: super admin siap (${email})`);
  return (await db.collection('users').findOne({ email }))._id;
}

async function seedSettings(db) {
  const r = await upsertMany(db.collection('settings'), loadJson('settings.json'), 'key');
  console.log(`[seed] settings: +${r.inserted} baru, ${r.updated} diperbarui`);
}

async function seedFaqs(db) {
  const docs = loadJson('faqs.json').map((f) => ({ ...f, isPublished: true }));
  const r = await upsertMany(db.collection('faqs'), docs, 'key');
  console.log(`[seed] faqs: +${r.inserted} baru, ${r.updated} diperbarui`);
}

/** Ekspansi jam operasional: { default, closedDays? } → 7 entri harian (0=Minggu). */
function buildOpeningHours(spec = {}) {
  const def = spec.default ?? { open: '08:00', close: '17:00' };
  const closedDays = new Set(spec.closedDays ?? []);
  return Array.from({ length: 7 }, (_, day) => ({
    day,
    open: def.open,
    close: def.close,
    isClosed: closedDays.has(day),
  }));
}

function validateEntry(entry, file) {
  const problems = [];
  for (const field of ['name', 'slug', 'shortDescription', 'description']) {
    if (!entry[field]) problems.push(`field '${field}' kosong`);
  }
  for (const field of ['name', 'shortDescription', 'description']) {
    const v = entry[field];
    if (v && (!v.id || !v.en)) problems.push(`field '${field}' harus bilingual (id & en)`);
  }
  const { lat, lng } = entry;
  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    lat < ID_BOUNDS.latMin ||
    lat > ID_BOUNDS.latMax ||
    lng < ID_BOUNDS.lngMin ||
    lng > ID_BOUNDS.lngMax
  ) {
    problems.push(`koordinat di luar wilayah Indonesia (lat=${lat}, lng=${lng})`);
  }
  if (problems.length) {
    throw new Error(`[seed] Entri tidak valid di ${file} (${entry.slug ?? '?'}):\n  - ${problems.join('\n  - ')}`);
  }
}

async function seedPlaces(db, adminId) {
  const placesDir = path.join(DATA_DIR, 'places');
  if (!existsSync(placesDir)) {
    console.warn('[seed] Direktori data/places tidak ditemukan — dilewati');
    return;
  }

  const provinceMap = new Map(
    (await db.collection('provinces').find().toArray()).map((p) => [p.slug, p._id])
  );
  const categoryMap = new Map(
    (await db.collection('categories').find().toArray()).map((c) => [c.slug, c._id])
  );
  const facilityMap = new Map(
    (await db.collection('facilities').find().toArray()).map((f) => [f.slug, f._id])
  );

  const files = readdirSync(placesDir).filter((f) => f.endsWith('.json'));
  let total = 0;

  for (const file of files) {
    const entries = loadJson('places', file);
    for (const entry of entries) {
      validateEntry(entry, file);

      const provinceId = provinceMap.get(entry.province);
      const categoryId = categoryMap.get(entry.category);
      if (!provinceId) throw new Error(`[seed] Provinsi '${entry.province}' tidak dikenal (${file} → ${entry.slug})`);
      if (!categoryId) throw new Error(`[seed] Kategori '${entry.category}' tidak dikenal (${file} → ${entry.slug})`);

      const facilityIds = (entry.facilities ?? []).map((slug) => {
        const id = facilityMap.get(slug);
        if (!id) throw new Error(`[seed] Fasilitas '${slug}' tidak dikenal (${file} → ${entry.slug})`);
        return id;
      });

      const doc = {
        name: entry.name,
        slug: entry.slug,
        thumbnail: {
          objectKey: `places/${entry.slug}/thumb.webp`, // key deterministik — file diunggah pada M3
          alt: entry.name,
        },
        shortDescription: entry.shortDescription,
        description: entry.description,
        history: entry.history ?? { id: '', en: '' },
        categoryId,
        provinceId,
        regency: entry.regency,
        district: entry.district ?? null,
        address: entry.address,
        postalCode: entry.postalCode ?? null,
        location: { type: 'Point', coordinates: [entry.lng, entry.lat] },
        googleMapsUrl: entry.googleMapsUrl ?? `https://maps.google.com/?q=${entry.lat},${entry.lng}`,
        ticketPrices: (entry.ticketPrices ?? []).map((t) => ({
          currency: 'IDR',
          note: t.note ?? null,
          ...t,
        })),
        openingHours: buildOpeningHours(entry.openingHours),
        contact: entry.contact ?? {},
        website: entry.website ?? null,
        socialMedia: entry.socialMedia ?? {},
        facilityIds,
        tags: entry.tags ?? [],
        operationalStatus: entry.operationalStatus ?? 'open',
        status: 'published',
        isFeatured: Boolean(entry.isFeatured),
        isHiddenGem: Boolean(entry.isHiddenGem),
        estimatedVisitorsPerYear: entry.estimatedVisitorsPerYear ?? null,
        seo: {},
        createdBy: adminId,
        updatedBy: adminId,
      };

      await db.collection('tourist_places').updateOne(
        { slug: doc.slug },
        {
          $set: { ...doc, updatedAt: now() },
          // Counter agregat hanya di-set saat insert agar hasil agregasi M3 tidak tertimpa
          $setOnInsert: { createdAt: now(), ratingAvg: 0, reviewCount: 0, viewCount: 0 },
        },
        { upsert: true }
      );
      total += 1;
    }
    console.log(`[seed] places: ${file} → ${entries.length} destinasi`);
  }
  console.log(`[seed] tourist_places: total ${total} destinasi diproses dari ${files.length} file provinsi`);
}

/** Hitung ulang placeCount (denormalisasi) di provinces & categories. */
async function recomputeCounts(db) {
  for (const [collName, refField] of [
    ['provinces', 'provinceId'],
    ['categories', 'categoryId'],
  ]) {
    const agg = await db
      .collection('tourist_places')
      .aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: `$${refField}`, count: { $sum: 1 } } },
      ])
      .toArray();
    await db.collection(collName).updateMany({}, { $set: { placeCount: 0 } });
    for (const { _id, count } of agg) {
      await db.collection(collName).updateOne({ _id }, { $set: { placeCount: count } });
    }
  }
  console.log('[seed] placeCount provinces & categories dihitung ulang');
}

async function main() {
  console.log('==============================================');
  console.log(' Destinesia Seeder — idempotent');
  console.log('==============================================');

  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    const db = client.db();
    console.log(`[seed] Terhubung ke database: ${db.databaseName}`);

    await ensureIndexes(db);
    await seedProvinces(db);
    await seedCategories(db);
    await seedFacilities(db);
    const adminId = await seedAdmin(db);
    await seedSettings(db);
    await seedFaqs(db);
    await seedPlaces(db, adminId);
    await recomputeCounts(db);

    console.log('----------------------------------------------');
    console.log('[seed] SELESAI ✔  (galeri/gambar & review dummy menyusul pada milestone M3)');
  } catch (err) {
    console.error('[seed] GAGAL:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
