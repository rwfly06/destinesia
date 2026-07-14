import mongoose from 'mongoose';
import { Review } from '../models/review.js';
import { Place } from '../models/place.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { getPagination, buildMeta } from '../utils/pagination.js';
import { idOrSlugFilter } from '../utils/resolve.js';

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  highest: { rating: -1, createdAt: -1 },
  lowest: { rating: 1, createdAt: -1 },
};

/** Hitung ulang ratingAvg & reviewCount destinasi. */
export async function recomputeRating(placeId) {
  const [agg] = await Review.aggregate([
    { $match: { placeId: new mongoose.Types.ObjectId(String(placeId)), isApproved: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Place.updateOne(
    { _id: placeId },
    {
      $set: {
        ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0,
        reviewCount: agg ? agg.count : 0,
      },
    }
  );
}

/** GET /reviews?destination=... */
export async function list(req, res) {
  const q = req.valid.query;
  const { page, limit, skip } = getPagination(q, { defaultLimit: 10 });

  const filter = { isApproved: true };
  if (q.destination) {
    const place = await Place.findOne(idOrSlugFilter(q.destination)).select('_id').lean();
    if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');
    filter.placeId = place._id;
  }

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate('placeId', 'name slug thumbnail')
      .sort(SORTS[q.sort] ?? SORTS.newest)
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  res.json({ success: true, data: items, meta: buildMeta(page, limit, total) });
}

/** POST /reviews — publik (tanpa login). */
export async function create(req, res) {
  const b = req.valid.body;
  const place = await Place.findOne({ ...idOrSlugFilter(b.destination), status: 'published' })
    .select('_id')
    .lean();
  if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');

  const review = await Review.create({
    placeId: place._id,
    username: b.username,
    rating: b.rating,
    comment: b.comment,
  });
  await recomputeRating(place._id);

  res.status(201).json({ success: true, message: 'Terima kasih atas ulasannya!', data: review });
}

/** DELETE /reviews/:id (admin) */
export async function remove(req, res) {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review tidak ditemukan');
  await review.deleteOne();
  await recomputeRating(review.placeId);
  res.json({ success: true, message: 'Review dihapus' });
}
