import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

interface PaginationProps {
  meta: PaginationMeta;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

function pageHref(basePath: string, params: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== 'page') sp.set(k, v);
  }
  if (page > 1) sp.set('page', String(page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Pagination berbasis link (SEO friendly, server component). */
export function Pagination({ meta, basePath, searchParams = {} }: PaginationProps) {
  const { page, totalPages } = meta;
  if (totalPages <= 1) return null;

  const windowPages: number[] = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p += 1) {
    windowPages.push(p);
  }

  const itemClass = (active: boolean, disabled = false) =>
    cn(
      'inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors',
      active
        ? 'bg-brand-600 text-white shadow-sm'
        : 'border border-slate-300 bg-white text-slate-700 hover:border-brand-400 hover:text-brand-700',
      disabled && 'pointer-events-none opacity-40'
    );

  return (
    <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <Link href={pageHref(basePath, searchParams, page - 1)} className={itemClass(false, page <= 1)} aria-label="Sebelumnya">
        <ChevronLeft size={16} />
      </Link>
      {windowPages[0] > 1 && (
        <>
          <Link href={pageHref(basePath, searchParams, 1)} className={itemClass(false)}>1</Link>
          {windowPages[0] > 2 && <span className="px-1 text-slate-400">…</span>}
        </>
      )}
      {windowPages.map((p) => (
        <Link key={p} href={pageHref(basePath, searchParams, p)} className={itemClass(p === page)}>
          {p}
        </Link>
      ))}
      {windowPages[windowPages.length - 1] < totalPages && (
        <>
          {windowPages[windowPages.length - 1] < totalPages - 1 && (
            <span className="px-1 text-slate-400">…</span>
          )}
          <Link href={pageHref(basePath, searchParams, totalPages)} className={itemClass(false)}>
            {totalPages}
          </Link>
        </>
      )}
      <Link href={pageHref(basePath, searchParams, page + 1)} className={itemClass(false, page >= totalPages)} aria-label="Berikutnya">
        <ChevronRight size={16} />
      </Link>
    </nav>
  );
}
