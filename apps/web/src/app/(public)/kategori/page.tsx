import type { Metadata } from 'next';
import Link from 'next/link';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { getCategories } from '@/services/public';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kategori Wisata',
  description:
    'Jelajahi destinasi berdasarkan kategori: pantai, gunung, air terjun, budaya, sejarah, hidden gem, dan banyak lagi.',
};

export default async function CategoriesPage() {
  const categories = await getCategories().catch(() => []);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 md:px-6">
      <div className="mb-10 text-center">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">Kategori Wisata</p>
        <h1 className="text-balance mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          Temukan Gaya Petualanganmu
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-500">
          {categories.length} kategori wisata untuk setiap tipe penjelajah — pilih yang paling menggambarkan liburanmu.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/kategori/${c.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-jungle-50 text-brand-600 transition-transform group-hover:scale-110">
              <DynamicIcon name={c.icon} size={26} />
            </span>
            <h2 className="mt-4 text-base font-extrabold text-slate-900 group-hover:text-brand-700">
              {c.name.id}
            </h2>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {c.description?.id}
            </p>
            <p className="mt-3 text-xs font-bold text-jungle-700">{c.placeCount} destinasi</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
