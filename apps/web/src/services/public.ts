import { api } from '@/lib/api';
import type {
  ApiEnvelope,
  Article,
  Category,
  Destination,
  Facility,
  PaginationMeta,
  Province,
  Review,
  StatsOverview,
} from '@/types';

export interface DestinationQuery {
  q?: string;
  province?: string;
  category?: string;
  sort?: 'newest' | 'oldest' | 'rating' | 'popular' | 'name';
  featured?: 'true' | 'false';
  hiddenGem?: 'true' | 'false';
  page?: number;
  limit?: number;
}

const clean = <T extends object>(params: T) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null));

export async function getDestinations(query: DestinationQuery = {}) {
  const res = await api.get<ApiEnvelope<Destination[]>>('/destinations', { params: clean(query) });
  return { items: res.data.data, meta: res.data.meta as PaginationMeta };
}

export async function getDestination(slug: string) {
  const res = await api.get<ApiEnvelope<Destination>>(`/destinations/${slug}`);
  return res.data.data;
}

export async function getProvinces() {
  const res = await api.get<ApiEnvelope<Province[]>>('/provinces');
  return res.data.data;
}

export async function getProvince(slug: string) {
  const res = await api.get<ApiEnvelope<Province>>(`/provinces/${slug}`);
  return res.data.data;
}

export async function getCategories() {
  const res = await api.get<ApiEnvelope<Category[]>>('/categories');
  return res.data.data;
}

export async function getCategory(slug: string) {
  const res = await api.get<ApiEnvelope<Category>>(`/categories/${slug}`);
  return res.data.data;
}

export async function getFacilities() {
  const res = await api.get<ApiEnvelope<Facility[]>>('/facilities');
  return res.data.data;
}

export interface ArticleQuery {
  q?: string;
  tag?: string;
  sort?: 'newest' | 'oldest' | 'popular';
  page?: number;
  limit?: number;
}

export async function getArticles(query: ArticleQuery = {}) {
  const res = await api.get<ApiEnvelope<Article[]>>('/articles', { params: clean(query) });
  return { items: res.data.data, meta: res.data.meta as PaginationMeta };
}

export async function getArticle(slug: string) {
  const res = await api.get<ApiEnvelope<Article>>(`/articles/${slug}`);
  return res.data.data;
}

export async function getReviews(destination: string, page = 1, limit = 6) {
  const res = await api.get<ApiEnvelope<Review[]>>('/reviews', {
    params: { destination, page, limit },
  });
  return { items: res.data.data, meta: res.data.meta as PaginationMeta };
}

export async function createReview(body: {
  destination: string;
  username: string;
  rating: number;
  comment: string;
}) {
  const res = await api.post<ApiEnvelope<Review>>('/reviews', body);
  return res.data.data;
}

export async function getStatsOverview() {
  const res = await api.get<ApiEnvelope<StatsOverview>>('/stats/overview');
  return res.data.data;
}
