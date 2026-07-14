import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchX } from 'lucide-react';
import { DestinationCard } from '@/components/destination/destination-card';
import { FiltersBar } from '@/components/destination/filters-bar';
import { Pagination } from '@/components/shared/pagination';
import { getCategories, getDestinations, getProvinces, type DestinationQuery } from '@/services/public';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jelajahi Destinasi Wisata Indonesia',
  description:
    'Nikmati keindahan alam Indonesia dari Sabang sampai Merauke — 200+ destinasi dengan foto, rating, dan petunjuk arah lokasi.',
};

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function DestinationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query: DestinationQuery = {
    q: params.q,
    province: params.province,
    category: params.category,
    sort: (params.sort as DestinationQuery['sort']) ?? 'newest',
    featured: params.featured as DestinationQuery['featured'],
    hiddenGem: params.hiddenGem as DestinationQuery['hiddenGem'],
    page: Number(params.page) || 1,
    limit: 12,
  };

  const [{ items, meta }, provinces, categories] = await Promise.all([
    getDestinations(query).catch(() => ({ items: [], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } })),
    getProvinces().catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 md:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          Jelajahi Destinasi
        </h1>
        <p className="mt-2 text-slate-500">
          {meta.total} destinasi wisata dari seluruh Indonesia siap kamu jelajahi.
        </p>
      </div>

      <Suspense>
        <FiltersBar provinces={provinces} categories={categories} />
      </Suspense>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <SearchX size={56} className="text-slate-300" />
          <h2 className="mt-4 text-lg font-bold text-slate-700">Tidak ada destinasi ditemukan</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Coba ubah kata kunci atau reset filter untuk melihat lebih banyak hasil.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((d, i) => (
            <DestinationCard key={d._id} destination={d} priority={i < 4} />
          ))}
        </div>
      )}

      <Pagination meta={meta} basePath="/destinasi" searchParams={params} />
    </div>
  );
}
