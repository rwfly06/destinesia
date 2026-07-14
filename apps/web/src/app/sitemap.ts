import type { MetadataRoute } from 'next';
import { getArticles, getCategories, getDestinations, getProvinces } from '@/services/public';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = ['', '/destinasi', '/provinsi', '/kategori', '/artikel'].map(
    (path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: path === '' ? 1 : 0.8,
    })
  );

  try {
    const [destinations, provinces, categories, articles] = await Promise.all([
      getDestinations({ limit: 100, sort: 'popular' }),
      getProvinces(),
      getCategories(),
      getArticles({ limit: 100 }),
    ]);

    return [
      ...staticRoutes,
      ...destinations.items.map((d) => ({
        url: `${SITE_URL}/destinasi/${d.slug}`,
        lastModified: new Date(d.createdAt),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
      ...provinces.map((p) => ({
        url: `${SITE_URL}/provinsi/${p.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...categories.map((c) => ({
        url: `${SITE_URL}/kategori/${c.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...articles.items.map((a) => ({
        url: `${SITE_URL}/artikel/${a.slug}`,
        lastModified: new Date(a.publishedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
