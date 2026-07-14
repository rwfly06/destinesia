import { Article } from '../models/article.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { getPagination, buildMeta } from '../utils/pagination.js';
import { idOrSlugFilter } from '../utils/resolve.js';
import { uniqueSlug } from '../utils/slugify.js';

const SORTS = {
  newest: { publishedAt: -1 },
  oldest: { publishedAt: 1 },
  popular: { viewCount: -1 },
};

const LIST_FIELDS = 'title slug excerpt thumbnail authorName tags publishedAt viewCount readingTimeMinutes isPublished';

function estimateReadingTime(content) {
  const words = String(content?.id ?? '').split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

/** GET /articles */
export async function list(req, res) {
  const q = req.valid.query;
  const { page, limit, skip } = getPagination(q, { defaultLimit: 9 });

  const filter = {};
  if (!req.user) filter.isPublished = true;
  if (q.tag) filter.tags = q.tag;
  if (q.q) {
    const rx = new RegExp(q.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ 'title.id': rx }, { 'title.en': rx }, { tags: rx }];
  }

  const [items, total] = await Promise.all([
    Article.find(filter)
      .select(LIST_FIELDS)
      .sort(SORTS[q.sort] ?? SORTS.newest)
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments(filter),
  ]);

  res.json({ success: true, data: items, meta: buildMeta(page, limit, total) });
}

/** GET /articles/:idOrSlug — detail + artikel terkait. */
export async function getOne(req, res) {
  const filter = idOrSlugFilter(req.params.idOrSlug);
  if (!req.user) filter.isPublished = true;

  const article = await Article.findOne(filter).lean();
  if (!article) throw new ApiError(404, 'Artikel tidak ditemukan');

  const [related] = await Promise.all([
    Article.find({
      _id: { $ne: article._id },
      isPublished: true,
      tags: { $in: article.tags },
    })
      .select(LIST_FIELDS)
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean(),
    Article.updateOne({ _id: article._id }, { $inc: { viewCount: 1 } }),
  ]);

  res.json({ success: true, data: { ...article, related } });
}

/** POST /articles (admin) */
export async function create(req, res) {
  const b = req.valid.body;
  const article = await Article.create({
    ...b,
    slug: await uniqueSlug(Article, b.slug ?? b.title.id),
    excerpt: b.excerpt ?? { id: b.content.id.slice(0, 180), en: b.content.en.slice(0, 180) },
    authorName: b.authorName ?? req.user.name,
    authorId: req.user._id,
    readingTimeMinutes: estimateReadingTime(b.content),
  });
  res.status(201).json({ success: true, message: 'Artikel dibuat', data: article });
}

/** PUT /articles/:idOrSlug (admin) */
export async function update(req, res) {
  const article = await Article.findOne(idOrSlugFilter(req.params.idOrSlug));
  if (!article) throw new ApiError(404, 'Artikel tidak ditemukan');

  const b = req.valid.body;
  if (b.slug && b.slug !== article.slug) {
    b.slug = await uniqueSlug(Article, b.slug, article._id);
  } else {
    delete b.slug;
  }
  Object.assign(article, b, { readingTimeMinutes: estimateReadingTime(b.content) });
  await article.save();
  res.json({ success: true, message: 'Artikel diperbarui', data: article });
}

/** DELETE /articles/:idOrSlug (admin) */
export async function remove(req, res) {
  const result = await Article.deleteOne(idOrSlugFilter(req.params.idOrSlug));
  if (!result.deletedCount) throw new ApiError(404, 'Artikel tidak ditemukan');
  res.json({ success: true, message: 'Artikel dihapus' });
}
