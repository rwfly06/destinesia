import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DestinationCard } from '@/components/destination/destination-card';
import { FiltersBar } from '@/components/destination/filters-bar';
import { Pagination } from '@/components/shared/pagination';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { getCategory, getDestinations, getProvinces, type DestinationQuery } from '@/services/public';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const c = await getCategory(slug);
    return { title: `${c.name.id} — ${c.placeCount} Destinasi`, description: c.description?.id };
  } catch {
    return { title: 'Kategori tidak ditemukan' };
  }
}

export default async function CategoryDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategory(slug).catch(() => null);
  if (!category) notFound();

  const query: DestinationQuery = {
    category: slug,
    q: sp.q,
    province: sp.province,
    sort: (sp.sort as DestinationQuery['sort']) ?? 'rating',
    page: Number(sp.page) || 1,
    limit: 12,
  };

  const [{ items, meta }, provinces] = await Promise.all([
    getDestinations(query).catch(() => ({ items: [], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } })),
    getProvinces().catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 md:px-6">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">Beranda</Link>
        <span>/</span>
        <Link href="/kategori" className="hover:text-brand-600">Kategori</Link>
        <span>/</span>
        <span className="text-slate-600">{category.name.id}</span>
      </nav>

      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white shadow-lg">
          <DynamicIcon name={category.icon} size={30} />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            {category.name.id}
          </h1>
          <p className="mt-1.5 max-w-2xl text-slate-500">{category.description?.id}</p>
          <p className="mt-1 text-sm font-bold text-jungle-700">{meta.total} destinasi tersedia</p>
        </div>
      </div>

      <Suspense>
        <FiltersBar provinces={provinces} categories={[]} hide={['category']} />
      </Suspense>

      {items.length === 0 ? (
        <p className="py-20 text-center text-slate-400">Belum ada destinasi pada kategori ini.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((d, i) => (
            <DestinationCard key={d._id} destination={d} priority={i < 4} />
          ))}
        </div>
      )}

      <Pagination meta={meta} basePath={`/kategori/${slug}`} searchParams={sp} />
    </div>
  );
}
