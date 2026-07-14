import { Province } from '../models/province.js';
import { Category } from '../models/category.js';
import { Facility } from '../models/facility.js';
import { Place } from '../models/place.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { idOrSlugFilter } from '../utils/resolve.js';
import { slugify, uniqueSlug } from '../utils/slugify.js';

/* ============ Helper generik master data (provinces & categories) ============ */

function makeCrud({ Model, label, mapBody }) {
  return {
    async list(_req, res) {
      const sortField = Model === Category ? { order: 1 } : { 'name.id': 1 };
      const items = await Model.find().sort(sortField).lean();
      res.json({ success: true, data: items, meta: { total: items.length } });
    },

    async getOne(req, res) {
      const item = await Model.findOne(idOrSlugFilter(req.params.idOrSlug)).lean();
      if (!item) throw new ApiError(404, `${label} tidak ditemukan`);
      res.json({ success: true, data: item });
    },

    async create(req, res) {
      const doc = await mapBody(req.valid.body);
      doc.slug = await uniqueSlug(Model, doc.slug ?? doc.name.id);
      const item = await Model.create(doc);
      res.status(201).json({ success: true, message: `${label} dibuat`, data: item });
    },

    async update(req, res) {
      const existing = await Model.findOne(idOrSlugFilter(req.params.idOrSlug));
      if (!existing) throw new ApiError(404, `${label} tidak ditemukan`);
      const doc = await mapBody(req.valid.body);
      Object.assign(existing, doc);
      await existing.save();
      res.json({ success: true, message: `${label} diperbarui`, data: existing });
    },

    async remove(req, res) {
      const existing = await Model.findOne(idOrSlugFilter(req.params.idOrSlug));
      if (!existing) throw new ApiError(404, `${label} tidak ditemukan`);
      const refField = Model === Province ? 'provinceId' : 'categoryId';
      const used = await Place.countDocuments({ [refField]: existing._id });
      if (used > 0) {
        throw new ApiError(409, `${label} masih dipakai oleh ${used} destinasi — pindahkan dahulu`);
      }
      await existing.deleteOne();
      res.json({ success: true, message: `${label} dihapus` });
    },
  };
}

export const provinceController = makeCrud({
  Model: Province,
  label: 'Provinsi',
  mapBody: async (b) => ({
    name: b.name,
    code: b.code,
    island: b.island,
    capital: b.capital,
    centroid: { type: 'Point', coordinates: b.centroid },
    description: b.description ?? {},
    image: b.image ?? null,
    ...(b.slug ? { slug: slugify(b.slug) } : {}),
  }),
});

export const categoryController = makeCrud({
  Model: Category,
  label: 'Kategori',
  mapBody: async (b) => ({
    name: b.name,
    icon: b.icon ?? 'map-pin',
    order: b.order ?? 99,
    description: b.description ?? {},
    image: b.image ?? null,
    isActive: b.isActive ?? true,
  }),
});

/** GET /facilities — daftar fasilitas (read-only publik). */
export async function listFacilities(_req, res) {
  const items = await Facility.find({ isActive: true }).sort({ 'name.id': 1 }).lean();
  res.json({ success: true, data: items, meta: { total: items.length } });
}
