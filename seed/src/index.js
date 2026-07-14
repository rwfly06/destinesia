import 'dotenv/config';
import path from 'node:path';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import { catalog } from '../data/destinations-catalog.js';
import { buildPlaceEntry, enrichEntry, buildReviews, buildArticles, picsum } from './generators.js';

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
    db.collection('articles').createIndex({ slug: 1 }, { unique: true }),
    db.collection('articles').createIndex({ isPublished: 1, publishedAt: -1 }),
    db.collection('articles').createIndex({ tags: 1 }),
    db.collection('reviews').createIndex({ key: 1 }, { unique: true, sparse: true }),
    db.collection('reviews').createIndex({ placeId: 1, createdAt: -1 }),
    db.collection('galleries').createIndex({ url: 1 }, { unique: true }),
    db.collection('galleries').createIndex({ placeId: 1, order: 1 }),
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
  }));
  const r = await upsertMany(db.collection('provinces'), docs, 'slug', { placeCount: 0 });
  // Gambar default hanya diisi bila belum ada — tidak menimpa foto asli (seed:images)
  for (const p of docs) {
    await db.collection('provinces').updateOne(
      { slug: p.slug, $or: [{ image: null }, { image: { $exists: false } }] },
      { $set: { image: picsum(`prov-${p.slug}`, 1200, 800) } }
    );
  }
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
  const provinceDocs = await db.collection('provinces').find().toArray();
  const provinceMap = new Map(provinceDocs.map((p) => [p.slug, p._id]));
  const categoryMap = new Map(
    (await db.collection('categories').find().toArray()).map((c) => [c.slug, c._id])
  );
  const facilityMap = new Map(
    (await db.collection('facilities').find().toArray()).map((f) => [f.slug, f._id])
  );

  // 1) Entri handcrafted dari data/places/*.json (diperkaya field baru bila kosong)
  const groups = [];
  if (existsSync(placesDir)) {
    for (const file of readdirSync(placesDir).filter((f) => f.endsWith('.json'))) {
      groups.push({ label: file, entries: loadJson('places', file).map(enrichEntry) });
    }
  }

  // 2) Entri hasil generator dari katalog destinasi nyata 38 provinsi
  const usedSlugs = new Set(groups.flatMap((g) => g.entries.map((e) => e.slug)));
  const provMeta = new Map(
    provinceDocs.map((p) => [p.slug, { slug: p.slug, nameId: p.name.id, nameEn: p.name.en }])
  );
  const generated = [];
  for (const [provSlug, rows] of Object.entries(catalog)) {
    const prov = provMeta.get(provSlug);
    if (!prov) throw new Error(`[seed] Provinsi katalog '${provSlug}' tidak dikenal`);
    for (const row of rows) generated.push(buildPlaceEntry(row, prov, usedSlugs));
  }
  groups.push({ label: `katalog-38-provinsi`, entries: generated });

  const gallerySpecs = [];
  const allEntries = [];
  let total = 0;

  for (const group of groups) {
    for (const entry of group.entries) {
      validateEntry(entry, group.label);

      const provinceId = provinceMap.get(entry.province);
      const categoryId = categoryMap.get(entry.category);
      if (!provinceId) throw new Error(`[seed] Provinsi '${entry.province}' tidak dikenal (${group.label} → ${entry.slug})`);
      if (!categoryId) throw new Error(`[seed] Kategori '${entry.category}' tidak dikenal (${group.label} → ${entry.slug})`);

      const facilityIds = (entry.facilities ?? []).map((slug) => {
        const id = facilityMap.get(slug);
        if (!id) throw new Error(`[seed] Fasilitas '${slug}' tidak dikenal (${group.label} → ${entry.slug})`);
        return id;
      });

      const doc = {
        name: entry.name,
        slug: entry.slug,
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
        activities: entry.activities ?? [],
        tips: entry.tips ?? [],
        bestTimeToVisit: entry.bestTimeToVisit ?? { id: '', en: '' },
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
          // Thumbnail & counter hanya saat insert — tidak menimpa foto asli / agregat
          $setOnInsert: {
            createdAt: now(),
            thumbnail: {
              url: entry.thumbnailUrl ?? picsum(entry.slug, 800, 600),
              objectKey: null,
              alt: entry.name,
            },
            ratingAvg: 0,
            reviewCount: 0,
            viewCount: 0,
          },
        },
        { upsert: true }
      );

      const saved = await db
        .collection('tourist_places')
        .findOne({ slug: doc.slug }, { projection: { _id: 1 } });
      gallerySpecs.push({
        placeId: saved._id,
        slug: doc.slug,
        name: entry.name,
        urls: entry.galleryUrls ?? [],
      });
      allEntries.push(entry);
      total += 1;
    }
    console.log(`[seed] places: ${group.label} → ${group.entries.length} destinasi`);
  }
  console.log(`[seed] tourist_places: total ${total} destinasi diproses`);
  return { gallerySpecs, allEntries, provinceDocs };
}

/** Galeri: 5 foto per destinasi — hanya bila destinasi belum punya galeri sama sekali. */
async function seedGalleries(db, gallerySpecs) {
  let inserted = 0;
  let skipped = 0;
  for (const spec of gallerySpecs) {
    const existing = await db.collection('galleries').countDocuments({ placeId: spec.placeId });
    if (existing > 0) {
      skipped += 1;
      continue; // sudah ada (foto asli dari seed:images / upload admin) — jangan ganggu
    }
    for (const [i, url] of spec.urls.entries()) {
      await db.collection('galleries').updateOne(
        { url },
        {
          $set: {
            placeId: spec.placeId,
            url,
            objectKey: null,
            caption: {
              id: `${spec.name.id} — foto ${i + 1}`,
              en: `${spec.name.en} — photo ${i + 1}`,
            },
            order: i,
            updatedAt: now(),
          },
          $setOnInsert: { createdAt: now() },
        },
        { upsert: true }
      );
      inserted += 1;
    }
  }
  console.log(`[seed] galleries: ${inserted} foto placeholder diproses, ${skipped} destinasi dilewati (sudah punya galeri)`);
}

/** Review dummy deterministik + hitung ulang ratingAvg/reviewCount. */
async function seedReviews(db, gallerySpecs) {
  let inserted = 0;
  for (const spec of gallerySpecs) {
    for (const r of buildReviews(spec.slug)) {
      const res = await db.collection('reviews').updateOne(
        { key: r.key },
        {
          $set: {
            placeId: spec.placeId,
            username: r.username,
            rating: r.rating,
            comment: r.comment,
            isApproved: true,
            updatedAt: now(),
          },
          $setOnInsert: { createdAt: r.createdAt },
        },
        { upsert: true }
      );
      if (res.upsertedCount) inserted += 1;
    }
  }

  const agg = await db
    .collection('reviews')
    .aggregate([
      { $match: { isApproved: true } },
      { $group: { _id: '$placeId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ])
    .toArray();
  for (const { _id, avg, count } of agg) {
    await db
      .collection('tourist_places')
      .updateOne({ _id }, { $set: { ratingAvg: Math.round(avg * 10) / 10, reviewCount: count } });
  }
  console.log(`[seed] reviews: +${inserted} baru (rating dihitung untuk ${agg.length} destinasi)`);
}

/** Artikel wisata (100+) dari generator template. */
async function seedArticles(db, allEntries, provinceDocs) {
  const provinces = provinceDocs.map((p) => ({
    slug: p.slug,
    nameId: p.name.id,
    nameEn: p.name.en,
    descId: p.description?.id,
  }));
  const placesByProvince = new Map();
  for (const e of allEntries) {
    if (!placesByProvince.has(e.province)) placesByProvince.set(e.province, []);
    placesByProvince.get(e.province).push(e);
  }
  const categories = loadJson('categories.json').map((c) => ({
    slug: c.slug,
    nameId: c.name.id,
    nameEn: c.name.en,
    descId: c.description?.id,
  }));

  const articles = buildArticles(provinces, placesByProvince, categories);
  let inserted = 0;
  let updated = 0;
  for (const a of articles) {
    const words = a.content.id.split(/\s+/).length;
    const { thumbnail, ...rest } = a;
    const res = await db.collection('articles').updateOne(
      { slug: a.slug },
      {
        $set: {
          ...rest,
          isPublished: true,
          readingTimeMinutes: Math.max(1, Math.round(words / 200)),
          updatedAt: now(),
        },
        // Thumbnail hanya saat insert — tidak menimpa foto asli dari seed:images
        $setOnInsert: { createdAt: now(), viewCount: 0, thumbnail },
      },
      { upsert: true }
    );
    if (res.upsertedCount) inserted += 1;
    else updated += 1;
  }
  console.log(`[seed] articles: +${inserted} baru, ${updated} diperbarui (total ${articles.length})`);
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
    const { gallerySpecs, allEntries, provinceDocs } = await seedPlaces(db, adminId);
    await seedGalleries(db, gallerySpecs);
    await seedReviews(db, gallerySpecs);
    await seedArticles(db, allEntries, provinceDocs);
    await recomputeCounts(db);

    console.log('----------------------------------------------');
    console.log('[seed] SELESAI ✔  Dataset lengkap: destinasi, galeri, review, artikel');
  } catch (err) {
    console.error('[seed] GAGAL:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
