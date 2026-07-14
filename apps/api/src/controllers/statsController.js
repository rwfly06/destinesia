import { Place } from '../models/place.js';
import { Province } from '../models/province.js';
import { Category } from '../models/category.js';
import { Article } from '../models/article.js';
import { Review } from '../models/review.js';

/** GET /stats/overview — statistik publik untuk landing page. */
export async function overview(_req, res) {
  const [destinations, provinces, categories, articles, reviews, ratingAgg] = await Promise.all([
    Place.countDocuments({ status: 'published' }),
    Province.countDocuments(),
    Category.countDocuments({ isActive: true }),
    Article.countDocuments({ isPublished: true }),
    Review.countDocuments({ isApproved: true }),
    Review.aggregate([
      { $match: { isApproved: true } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      destinations,
      provinces,
      categories,
      articles,
      reviews,
      avgRating: ratingAgg[0] ? Math.round(ratingAgg[0].avg * 10) / 10 : 0,
    },
  });
}

/** GET /stats/dashboard (admin) — ringkasan untuk dashboard admin. */
export async function dashboard(_req, res) {
  const [
    totalPlaces,
    publishedPlaces,
    draftPlaces,
    totalArticles,
    totalReviews,
    viewAgg,
    latestPlaces,
    latestReviews,
    topRated,
    byCategory,
  ] = await Promise.all([
    Place.countDocuments(),
    Place.countDocuments({ status: 'published' }),
    Place.countDocuments({ status: 'draft' }),
    Article.countDocuments(),
    Review.countDocuments(),
    Place.aggregate([{ $group: { _id: null, views: { $sum: '$viewCount' } } }]),
    Place.find()
      .select('name slug status ratingAvg createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Review.find()
      .populate('placeId', 'name slug')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Place.find({ status: 'published' })
      .select('name slug ratingAvg reviewCount viewCount')
      .sort({ ratingAvg: -1, reviewCount: -1 })
      .limit(5)
      .lean(),
    Category.find().select('name slug icon placeCount').sort({ placeCount: -1 }).limit(6).lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        places: totalPlaces,
        published: publishedPlaces,
        draft: draftPlaces,
        articles: totalArticles,
        reviews: totalReviews,
        totalViews: viewAgg[0]?.views ?? 0,
      },
      latestPlaces,
      latestReviews,
      topRated,
      byCategory,
    },
  });
}
