import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Landmark, MapPin } from 'lucide-react';
import { DestinationCard } from '@/components/destination/destination-card';
import { FiltersBar } from '@/components/destination/filters-bar';
import { Pagination } from '@/components/shared/pagination';
import { getCategories, getDestinations, getProvince, type DestinationQuery } from '@/services/public';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const p = await getProvince(slug);
    return {
      title: `Wisata ${p.name.id} — ${p.placeCount} Destinasi`,
      description: p.description?.id,
      openGraph: { images: p.image ? [{ url: p.image }] : undefined },
    };
  } catch {
    return { title: 'Provinsi tidak ditemukan' };
  }
}

export default async function ProvinceDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const province = await getProvince(slug).catch(() => null);
  if (!province) notFound();

  const query: DestinationQuery = {
    province: slug,
    q: sp.q,
    category: sp.category,
    sort: (sp.sort as DestinationQuery['sort']) ?? 'rating',
    page: Number(sp.page) || 1,
    limit: 12,
  };

  const [{ items, meta }, categories] = await Promise.all([
    getDestinations(query).catch(() => ({ items: [], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } })),
    getCategories().catch(() => []),
  ]);

  return (
    <>
      {/* Banner provinsi */}
      <section className="relative flex h-80 items-end overflow-hidden">
        {province.image && (
          <Image src={province.image} alt={province.name.id} fill priority sizes="100vw" className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/30" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 md:px-6">
          <p className="flex items-center gap-1.5 text-sm font-bold text-white/70 capitalize">
            <Landmark size={15} />
            Pulau {province.island.replace(/-/g, ' ')} · Ibu kota {province.capital}
          </p>
          <h1 className="mt-1 text-4xl font-extrabold text-white md:text-5xl">{province.name.id}</h1>
          {province.description?.id && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
              {province.description.id}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-600">Beranda</Link>
          <span>/</span>
          <Link href="/provinsi" className="hover:text-brand-600">Provinsi</Link>
          <span>/</span>
          <span className="text-slate-600">{province.name.id}</span>
        </nav>

        <div className="mb-6 flex items-center gap-2">
          <MapPin size={18} className="text-brand-600" />
          <h2 className="text-xl font-extrabold text-slate-900">
            {meta.total} Destinasi di {province.name.id}
          </h2>
        </div>

        <Suspense>
          <FiltersBar provinces={[]} categories={categories} hide={['province']} />
        </Suspense>

        {items.length === 0 ? (
          <p className="py-20 text-center text-slate-400">Belum ada destinasi yang cocok dengan filter.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((d, i) => (
              <DestinationCard key={d._id} destination={d} priority={i < 4} />
            ))}
          </div>
        )}

        <Pagination meta={meta} basePath={`/provinsi/${slug}`} searchParams={sp} />
      </div>
    </>
  );
}
