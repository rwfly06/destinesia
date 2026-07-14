import 'dotenv/config';
import { MongoClient } from 'mongodb';

/* ============================================================
 * Destinesia — Pengambil foto asli destinasi dari Wikipedia/Wikimedia.
 * Untuk tiap destinasi: cari artikel (id.wiki → en.wiki → pencarian),
 * ambil gambar utama + galeri, lalu perbarui thumbnail, galleries,
 * gambar provinsi, dan thumbnail artikel terkait.
 * Idempotent — aman dijalankan ulang. Jalankan: npm run seed:images
 * ============================================================ */

const MONGO_URI =
  process.env.MONGO_URI ??
  'mongodb://destinesia:destinesia_dev@localhost:27017/destinesia?authSource=admin';

const FETCH_OPTS = {
  headers: {
    'User-Agent': 'DestinesiaSeeder/1.0 (proyek edukasi; hello@destinesia.id)',
    Accept: 'application/json',
  },
};

// File yang bukan foto pemandangan (peta, logo, lambang, dsb.)
const BAD_FILE =
  /(map|peta|logo|flag|bendera|coat|lambang|locator|icon|seal|emblem|montage|collage|cover|crest|badge|stamp|wordmark|scan|diagram|chart|infobox|photomontage|animasi|animation)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Fallback bila tak ada artikel Wikipedia: foto pemandangan sesuai kategori (LoremFlickr). */
const CATEGORY_KEYWORDS = {
  pantai: 'beach,tropical,indonesia',
  gunung: 'mountain,volcano,indonesia',
  'air-terjun': 'waterfall,tropical',
  danau: 'lake,nature',
  pulau: 'island,tropical,sea',
  'wisata-alam': 'nature,landscape,indonesia',
  'wisata-budaya': 'culture,traditional,indonesia',
  'wisata-sejarah': 'temple,heritage,indonesia',
  'wisata-religi': 'mosque,architecture',
  'desa-wisata': 'village,rural,indonesia',
  museum: 'museum,architecture',
  'taman-nasional': 'rainforest,wildlife',
  goa: 'cave,rock',
  'kuliner-khas': 'indonesian,food,market',
  ekowisata: 'rainforest,nature',
  agrowisata: 'ricefield,plantation',
  'wisata-kota': 'city,skyline,indonesia',
  'hidden-gem': 'nature,tropical,paradise',
  'taman-hiburan': 'amusement,park',
  'wisata-belanja': 'market,street,indonesia',
};

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function fallbackImages(place, categorySlug) {
  const keywords = CATEGORY_KEYWORDS[categorySlug] ?? 'nature,indonesia';
  const base = hashCode(place.slug);
  return Array.from(
    { length: 5 },
    (_, i) => `https://loremflickr.com/1280/850/${keywords}?lock=${(base + i * 97) % 9999}`
  );
}

async function jfetch(url, tries = 4) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url, FETCH_OPTS);
      if (res.status === 404) return null;
      if (res.status === 429) {
        await sleep(1500 * (i + 1)); // rate limit — mundur lebih lama
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      if (i < tries - 1) await sleep(700 * (i + 1));
    }
  }
  return null;
}

/** Ubah URL original Wikimedia menjadi thumbnail 1280px (hemat bandwidth). */
export function toThumb(url, originalWidth = null) {
  if (!url || !url.includes('upload.wikimedia.org') || url.includes('/thumb/')) return url;
  if (originalWidth !== null && originalWidth <= 1280) return url;
  const m = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/[^/]+)\/(.+\/)?([^/]+)$/);
  if (!m) return url;
  const [, base, hashPath = '', file] = m;
  return `${base}/thumb/${hashPath}${file}/1280px-${file}`;
}

/** Coba resolve judul artikel via REST summary (mengikuti redirect). */
async function resolvePage(lang, title) {
  const j = await jfetch(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`
  );
  if (j && j.type === 'standard') {
    return {
      lang,
      title: j.title,
      main: j.originalimage?.source
        ? toThumb(j.originalimage.source, j.originalimage.width ?? null)
        : (j.thumbnail?.source ?? null),
    };
  }
  return null;
}

/** Fallback: pencarian full-text, coba beberapa kandidat teratas yang relevan. */
const GENERIC_WORDS = new Set([
  'pantai', 'danau', 'gunung', 'pulau', 'taman', 'nasional', 'wisata', 'kampung', 'desa',
  'bukit', 'masjid', 'museum', 'benteng', 'candi', 'kota', 'kabupaten', 'air', 'terjun',
  'kawasan', 'kepulauan', 'dusun', 'goa', 'gua', 'istana', 'adat', 'raya', 'agung', 'beach',
  'lake', 'mount', 'island', 'temple', 'park', 'village', 'hill', 'sari', 'tugu', 'alam',
]);

/** Judul hasil pencarian dianggap relevan bila memuat kata khas dari nama tempat. */
function isRelevant(placeName, title) {
  const t = title.toLowerCase();
  const tokens = placeName
    .toLowerCase()
    .replace(/[()\-—,.]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !GENERIC_WORDS.has(w));
  if (!tokens.length) return true; // nama hanya kata generik — terima hasil teratas
  return tokens.some((w) => t.includes(w.slice(0, 4)));
}

async function searchPage(lang, q, placeName) {
  const j = await jfetch(
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&srnamespace=0&format=json&origin=*`
  );
  const hits = j?.query?.search ?? [];
  for (const h of hits) {
    if (!isRelevant(placeName, h.title)) continue;
    const p = await resolvePage(lang, h.title);
    if (p) return p;
  }
  return null;
}

/** Ambil daftar foto layak pakai dari sebuah artikel. */
async function pageImages(lang, title) {
  const j = await jfetch(
    `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&generator=images&gimlimit=30&prop=imageinfo&iiprop=url%7Cmime%7Csize&iiurlwidth=1280&format=json&origin=*`
  );
  const pages = j?.query?.pages ? Object.values(j.query.pages) : [];
  const imgs = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    if (!/image\/(jpeg|png)/.test(ii.mime ?? '')) continue;
    if (BAD_FILE.test(p.title ?? '')) continue;
    if ((ii.width ?? 0) < 500 || (ii.height ?? 0) < 350) continue;
    imgs.push({ url: ii.thumburl ?? ii.url, area: (ii.width ?? 0) * (ii.height ?? 0) });
  }
  imgs.sort((a, b) => b.area - a.area);
  return imgs.map((i) => i.url);
}

/** Temukan hingga 5 foto asli untuk satu destinasi (gabungan artikel ID + EN). */
async function findImages(place) {
  const raw = [place.name?.id, place.name?.en].filter(Boolean);
  // Varian judul: tanpa keterangan dalam kurung — "Monumen Nasional (Monas)" → "Monumen Nasional"
  const candidates = [...new Set(raw.flatMap((n) => [n, n.replace(/\s*\([^)]*\)\s*/g, ' ').trim()]))].filter(Boolean);
  const regencyShort = (place.regency ?? '').replace(/^(Kabupaten|Kota)\s+/i, '');

  const pages = [];
  for (const c of candidates) {
    const p = await resolvePage('id', c);
    if (p) {
      pages.push(p);
      break;
    }
  }
  for (const c of candidates) {
    const p = await resolvePage('en', c);
    if (p) {
      pages.push(p);
      break;
    }
  }
  if (!pages.length) {
    // Pencarian full-text dengan konteks kabupaten → tanpa konteks → en.wiki
    const attempts = [
      ['id', `${candidates[0]} ${regencyShort}`.trim()],
      ['id', candidates[0]],
      ['en', candidates[1] ?? candidates[0]],
    ];
    for (const [lang, q] of attempts) {
      const s = await searchPage(lang, q, candidates[0]);
      if (s) {
        pages.push(s);
        break;
      }
    }
  }
  if (!pages.length) return null;

  const mains = pages.map((p) => p.main).filter((u) => u && !BAD_FILE.test(u));
  const galleries = [];
  for (const p of pages) galleries.push(...(await pageImages(p.lang, p.title)));

  const imgs = [...new Set([...mains, ...galleries])];
  return imgs.length
    ? { images: imgs.slice(0, 5), source: pages.map((p) => `${p.lang}:${p.title}`).join(' + ') }
    : null;
}

async function insertGallery(galleries, place, urls) {
  await galleries.deleteMany({ placeId: place._id, objectKey: null });
  let order = 0;
  for (const url of urls) {
    const doc = {
      placeId: place._id,
      url,
      objectKey: null,
      caption: {
        id: `${place.name.id} — foto ${order + 1}`,
        en: `${place.name.en} — photo ${order + 1}`,
      },
      order,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    try {
      await galleries.insertOne(doc);
    } catch (err) {
      if (err.code === 11000) {
        // URL sudah dipakai destinasi lain (foto Commons yang sama) — tambahkan fragmen unik
        await galleries.insertOne({ ...doc, url: `${url}#${place.slug}` });
      } else throw err;
    }
    order += 1;
  }
}

async function main() {
  console.log('==============================================');
  console.log(' Destinesia — Ambil foto asli dari Wikipedia');
  console.log('==============================================');

  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db();
  const placesColl = db.collection('tourist_places');
  const galleries = db.collection('galleries');
  const provinces = db.collection('provinces');
  const articles = db.collection('articles');

  const FORCE = process.env.FORCE === '1';
  const filter = FORCE ? {} : { 'thumbnail.url': { $not: /wikimedia\.org|loremflickr\.com/ } };
  const places = await placesColl
    .find(filter)
    .project({ name: 1, slug: 1, provinceId: 1, categoryId: 1, ratingAvg: 1, regency: 1 })
    .toArray();
  const categoryBySlugId = new Map(
    (await db.collection('categories').find().project({ slug: 1 }).toArray()).map((c) => [
      String(c._id),
      c.slug,
    ])
  );
  console.log(`[img] Memproses ${places.length} destinasi${FORCE ? ' (FORCE)' : ' yang belum berfoto asli'} (butuh internet)...`);

  const results = new Map(); // placeId → { url, ratingAvg, provinceId }
  const misses = [];
  let done = 0;

  const CONCURRENCY = 3;
  const queue = [...places];
  async function worker() {
    while (queue.length) {
      const place = queue.shift();
      const found = await findImages(place).catch(() => null);
      done += 1;
      if (found) {
        await placesColl.updateOne(
          { _id: place._id },
          { $set: { 'thumbnail.url': found.images[0], 'thumbnail.objectKey': null } }
        );
        await insertGallery(galleries, place, found.images);
        await articles.updateOne(
          { slug: `panduan-lengkap-${place.slug}` },
          { $set: { thumbnail: found.images[0] } }
        );
        results.set(String(place._id), {
          url: found.images[0],
          ratingAvg: place.ratingAvg ?? 0,
          provinceId: String(place.provinceId),
        });
      } else {
        // Tidak ada artikel — pakai foto pemandangan sesuai kategori (bukan acak)
        const catSlug = categoryBySlugId.get(String(place.categoryId));
        const imgs = fallbackImages(place, catSlug);
        await placesColl.updateOne(
          { _id: place._id },
          { $set: { 'thumbnail.url': imgs[0], 'thumbnail.objectKey': null } }
        );
        await insertGallery(galleries, place, imgs);
        misses.push(place.slug);
      }
      if (done % 25 === 0) console.log(`[img] ${done}/${places.length} diproses...`);
      await sleep(250); // sopan terhadap API Wikimedia
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // Gambar provinsi = foto destinasi ber-rating tertinggi (tidak menimpa yang sudah asli)
  const provDocs = await provinces.find().project({ slug: 1, image: 1 }).toArray();
  let provUpdated = 0;
  for (const prov of provDocs) {
    if (prov.image && /wikimedia\.org/.test(prov.image)) continue;
    const best = [...results.values()]
      .filter((r) => r.provinceId === String(prov._id))
      .sort((a, b) => b.ratingAvg - a.ratingAvg)[0];
    if (best) {
      await provinces.updateOne({ _id: prov._id }, { $set: { image: best.url } });
      await articles.updateOne(
        { slug: `destinasi-terbaik-di-${prov.slug}` },
        { $set: { thumbnail: best.url } }
      );
      provUpdated += 1;
    }
  }

  console.log('----------------------------------------------');
  console.log(`[img] SELESAI ✔  ${results.size}/${places.length} destinasi mendapat foto asli Wikipedia`);
  console.log(`[img] ${provUpdated} provinsi memakai foto destinasi terbaiknya`);
  if (misses.length) {
    console.log(`[img] ${misses.length} destinasi memakai foto pemandangan sesuai kategori (tanpa artikel wiki)`);
  }
  await client.close();
}

main().catch((err) => {
  console.error('[img] GAGAL:', err.message);
  process.exitCode = 1;
});
