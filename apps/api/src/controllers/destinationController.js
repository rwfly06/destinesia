import { Place } from '../models/place.js';
import { Province } from '../models/province.js';
import { Category } from '../models/category.js';
import { Facility } from '../models/facility.js';
import { Gallery } from '../models/gallery.js';
import { Review } from '../models/review.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { getPagination, buildMeta } from '../utils/pagination.js';
import { idOrSlugFilter } from '../utils/resolve.js';
import { uniqueSlug } from '../utils/slugify.js';

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  rating: { ratingAvg: -1, reviewCount: -1 },
  popular: { viewCount: -1 },
  name: { 'name.id': 1 },
};

const LIST_FIELDS =
  'name slug thumbnail shortDescription regency district location ratingAvg reviewCount viewCount isFeatured isHiddenGem tags status operationalStatus createdAt';

/** Hitung ulang placeCount provinsi & kategori (denormalisasi). */
export async function recomputePlaceCounts() {
  for (const [Model, field] of [
    [Province, 'provinceId'],
    [Category, 'categoryId'],
  ]) {
    const agg = await Place.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    ]);
    await Model.updateMany({}, { $set: { placeCount: 0 } });
    await Promise.all(
      agg.map(({ _id, count }) => Model.updateOne({ _id }, { $set: { placeCount: count } }))
    );
  }
}

async function resolveRefs(body) {
  const [province, category] = await Promise.all([
    Province.findOne(idOrSlugFilter(body.province)).lean(),
    Category.findOne(idOrSlugFilter(body.category)).lean(),
  ]);
  if (!province) throw new ApiError(422, `Provinsi '${body.province}' tidak dikenal`);
  if (!category) throw new ApiError(422, `Kategori '${body.category}' tidak dikenal`);

  let facilityIds = [];
  if (body.facilities?.length) {
    const facilities = await Facility.find({
      $or: body.facilities.map((f) => idOrSlugFilter(f)),
    }).lean();
    if (facilities.length !== body.facilities.length) {
      throw new ApiError(422, 'Sebagian fasilitas tidak dikenal');
    }
    facilityIds = facilities.map((f) => f._id);
  }
  return { province, category, facilityIds };
}

function toDoc(body, { province, category, facilityIds }, userId) {
  return {
    name: body.name,
    shortDescription: body.shortDescription,
    description: body.description,
    history: body.history ?? {},
    categoryId: category._id,
    provinceId: province._id,
    regency: body.regency,
    district: body.district ?? null,
    address: body.address,
    postalCode: body.postalCode ?? null,
    location: { type: 'Point', coordinates: [body.lng, body.lat] },
    googleMapsUrl: body.googleMapsUrl ?? `https://maps.google.com/?q=${body.lat},${body.lng}`,
    thumbnail: body.thumbnailUrl
      ? { url: body.thumbnailUrl, objectKey: null, alt: body.name }
      : undefined,
    ticketPrices: body.ticketPrices ?? [],
    openingHours: body.openingHours ?? [],
    contact: body.contact ?? {},
    website: body.website ?? null,
    socialMedia: body.socialMedia ?? {},
    facilityIds,
    activities: body.activities ?? [],
    tips: body.tips ?? [],
    bestTimeToVisit: body.bestTimeToVisit ?? {},
    tags: body.tags ?? [],
    operationalStatus: body.operationalStatus ?? 'open',
    status: body.status ?? 'draft',
    isFeatured: body.isFeatured ?? false,
    isHiddenGem: body.isHiddenGem ?? false,
    estimatedVisitorsPerYear: body.estimatedVisitorsPerYear ?? null,
    updatedBy: userId,
  };
}

/** GET /destinations — pencarian, filter, sort, pagination. */
export async function list(req, res) {
  const q = req.valid.query;
  const { page, limit, skip } = getPagination(q);

  const filter = {};
  // Non-admin hanya melihat yang published
  if (req.user && q.status && q.status !== 'all') filter.status = q.status;
  else if (!req.user || !q.status) filter.status = 'published';

  if (q.q) filter.$text = { $search: q.q };
  if (q.featured) filter.isFeatured = q.featured === 'true';
  if (q.hiddenGem) filter.isHiddenGem = q.hiddenGem === 'true';

  if (q.province) {
    const prov = await Province.findOne(idOrSlugFilter(q.province)).select('_id').lean();
    if (!prov) throw new ApiError(404, `Provinsi '${q.province}' tidak ditemukan`);
    filter.provinceId = prov._id;
  }
  if (q.category) {
    const cat = await Category.findOne(idOrSlugFilter(q.category)).select('_id').lean();
    if (!cat) throw new ApiError(404, `Kategori '${q.category}' tidak ditemukan`);
    filter.categoryId = cat._id;
  }

  const sort = q.q ? { score: { $meta: 'textScore' } } : (SORTS[q.sort] ?? SORTS.newest);

  const [items, total] = await Promise.all([
    Place.find(filter)
      .select(q.q ? { score: { $meta: 'textScore' } } : LIST_FIELDS)
      .populate('provinceId', 'name slug')
      .populate('categoryId', 'name slug icon')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Place.countDocuments(filter),
  ]);

  res.json({ success: true, data: items, meta: buildMeta(page, limit, total) });
}

/** GET /destinations/:idOrSlug — detail lengkap + galeri + destinasi serupa. */
export async function getOne(req, res) {
  const filter = idOrSlugFilter(req.params.idOrSlug);
  if (!req.user) filter.status = 'published';

  const place = await Place.findOne(filter)
    .populate('provinceId', 'name slug island capital')
    .populate('categoryId', 'name slug icon')
    .populate('facilityIds', 'name slug icon')
    .lean();
  if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');

  const [gallery, similar] = await Promise.all([
    Gallery.find({ placeId: place._id }).sort({ order: 1 }).lean(),
    Place.find({
      _id: { $ne: place._id },
      status: 'published',
      $or: [{ categoryId: place.categoryId._id }, { provinceId: place.provinceId._id }],
    })
      .select(LIST_FIELDS)
      .populate('provinceId', 'name slug')
      .populate('categoryId', 'name slug icon')
      .sort({ ratingAvg: -1, reviewCount: -1 })
      .limit(4)
      .lean(),
    // fire-and-forget: penambahan viewCount tidak menunda respons
    Place.updateOne({ _id: place._id }, { $inc: { viewCount: 1 } }),
  ]);

  res.json({ success: true, data: { ...place, gallery, similar } });
}

/** POST /destinations (admin) */
export async function create(req, res) {
  const body = req.valid.body;
  const refs = await resolveRefs(body);
  const doc = toDoc(body, refs, req.user._id);
  doc.slug = await uniqueSlug(Place, body.slug ?? body.name.id);
  doc.createdBy = req.user._id;
  if (!doc.thumbnail) {
    doc.thumbnail = {
      url: `https://picsum.photos/seed/${doc.slug}/800/600`,
      objectKey: null,
      alt: body.name,
    };
  }

  const place = await Place.create(doc);
  await recomputePlaceCounts();
  res.status(201).json({ success: true, message: 'Destinasi dibuat', data: place });
}

/** PUT /destinations/:idOrSlug (admin) */
export async function update(req, res) {
  const place = await Place.findOne(idOrSlugFilter(req.params.idOrSlug));
  if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');

  const body = req.valid.body;
  const refs = await resolveRefs(body);
  const doc = toDoc(body, refs, req.user._id);
  if (body.slug && body.slug !== place.slug) {
    doc.slug = await uniqueSlug(Place, body.slug, place._id);
  }
  if (!doc.thumbnail) delete doc.thumbnail; // pertahankan thumbnail lama

  Object.assign(place, doc);
  await place.save();
  await recomputePlaceCounts();
  res.json({ success: true, message: 'Destinasi diperbarui', data: place });
}

/** DELETE /destinations/:idOrSlug (admin) — ikut menghapus galeri & review. */
export async function remove(req, res) {
  const place = await Place.findOne(idOrSlugFilter(req.params.idOrSlug));
  if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');

  await Promise.all([
    Gallery.deleteMany({ placeId: place._id }),
    Review.deleteMany({ placeId: place._id }),
    place.deleteOne(),
  ]);
  await recomputePlaceCounts();
  res.json({ success: true, message: 'Destinasi beserta galeri & review dihapus' });
}
