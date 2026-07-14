import type { Metadata } from 'next';
import { SearchX } from 'lucide-react';
import { ArticleCard } from '@/components/article/article-card';
import { Pagination } from '@/components/shared/pagination';
import { getArticles, type ArticleQuery } from '@/services/public';
import { ArticleSearch } from '@/components/article/article-search';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Artikel & Tips Wisata',
  description:
    'Panduan perjalanan, itinerary, dan tips wisata Indonesia dari tim Destinesia — teman terbaik merencanakan liburanmu.',
};

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function ArticlesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const query: ArticleQuery = {
    q: sp.q,
    tag: sp.tag,
    sort: (sp.sort as ArticleQuery['sort']) ?? 'newest',
    page: Number(sp.page) || 1,
    limit: 9,
  };

  const { items, meta } = await getArticles(query).catch(() => ({
    items: [],
    meta: { page: 1, limit: 9, total: 0, totalPages: 1 },
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 md:px-6">
      <div className="mb-10 text-center">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">Artikel Wisata</p>
        <h1 className="text-balance mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          Inspirasi & Panduan Perjalanan
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-500">
          {meta.total} artikel siap menemani perencanaan liburanmu.
        </p>
      </div>

      <ArticleSearch />

      {sp.tag && (
        <p className="mt-4 text-sm text-slate-500">
          Menampilkan artikel dengan tag <strong className="text-brand-700">#{sp.tag}</strong>
        </p>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <SearchX size={56} className="text-slate-300" />
          <h2 className="mt-4 text-lg font-bold text-slate-700">Tidak ada artikel ditemukan</h2>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <ArticleCard key={a._id} article={a} />
          ))}
        </div>
      )}

      <Pagination meta={meta} basePath="/artikel" searchParams={sp} />
    </div>
  );
}
