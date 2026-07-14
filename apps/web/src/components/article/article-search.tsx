'use client';

import { Suspense, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

function SearchForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') ?? '');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams(searchParams.toString());
    if (q.trim()) sp.set('q', q.trim());
    else sp.delete('q');
    sp.delete('page');
    router.push(`${pathname}?${sp.toString()}`, { scroll: false });
  }

  return (
    <form onSubmit={submit} className="relative mx-auto max-w-xl">
      <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari judul artikel atau tag..."
        className="h-12 w-full rounded-2xl border border-slate-300 bg-white pl-11 pr-24 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
      <button
        type="submit"
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
      >
        Cari
      </button>
    </form>
  );
}

export function ArticleSearch() {
  return (
    <Suspense>
      <SearchForm />
    </Suspense>
  );
}
