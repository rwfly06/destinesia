'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Filter, Search, X } from 'lucide-react';
import { Select } from '@/components/ui/field';
import type { Category, Province } from '@/types';

interface FiltersBarProps {
  provinces: Province[];
  categories: Category[];
  /** Sembunyikan dropdown tertentu (mis. di halaman provinsi). */
  hide?: Array<'province' | 'category'>;
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'rating', label: 'Rating Tertinggi' },
  { value: 'popular', label: 'Paling Populer' },
  { value: 'name', label: 'Nama A-Z' },
  { value: 'oldest', label: 'Terlama' },
];

export function FiltersBar({ provinces, categories, hide = [] }: FiltersBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') ?? '');

  useEffect(() => setQ(searchParams.get('q') ?? ''), [searchParams]);

  const setParam = useCallback(
    (key: string, value: string) => {
      const sp = new URLSearchParams(searchParams.toString());
      if (value) sp.set(key, value);
      else sp.delete(key);
      sp.delete('page'); // reset pagination saat filter berubah
      router.push(`${pathname}?${sp.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const hasFilter = ['q', 'province', 'category', 'sort', 'featured', 'hiddenGem'].some((k) =>
    searchParams.get(k)
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setParam('q', q.trim());
          }}
        >
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama destinasi, deskripsi, atau tag..."
            className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-24 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <button
            type="submit"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            Cari
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex">
          {!hide.includes('province') && (
            <div className="relative">
              <Filter size={13} className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-slate-400" />
              <Select
                aria-label="Filter provinsi"
                value={searchParams.get('province') ?? ''}
                onChange={(e) => setParam('province', e.target.value)}
                className="h-11 !w-auto min-w-36 !pl-8 text-xs font-semibold"
              >
                <option value="">Semua Provinsi</option>
                {provinces.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name.id}
                  </option>
                ))}
              </Select>
            </div>
          )}
          {!hide.includes('category') && (
            <div className="relative">
              <Filter size={13} className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-slate-400" />
              <Select
                aria-label="Filter kategori"
                value={searchParams.get('category') ?? ''}
                onChange={(e) => setParam('category', e.target.value)}
                className="h-11 !w-auto min-w-36 !pl-8 text-xs font-semibold"
              >
                <option value="">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name.id}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="relative">
            <ArrowUpDown size={13} className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-slate-400" />
            <Select
              aria-label="Urutkan"
              value={searchParams.get('sort') ?? 'newest'}
              onChange={(e) => setParam('sort', e.target.value)}
              className="h-11 !w-auto min-w-36 !pl-8 text-xs font-semibold"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
          {hasFilter && (
            <button
              onClick={() => router.push(pathname, { scroll: false })}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              <X size={14} />
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
