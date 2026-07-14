'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminListDestinations, deleteDestination, apiErrorMessage } from '@/services/admin';
import type { Destination, PaginationMeta, Province } from '@/types';

export default function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminListDestinations({ page, limit: 10, q: search || undefined, sort: 'newest' });
      setItems(res.items);
      setMeta(res.meta);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function onDelete(d: Destination) {
    if (!window.confirm(`Hapus destinasi "${d.name.id}" beserta galeri & reviewnya?`)) return;
    setDeleting(d.slug);
    try {
      await deleteDestination(d.slug);
      await load();
    } catch (err) {
      alert(apiErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Destinasi</h1>
          <p className="mt-1 text-sm text-slate-500">{meta?.total ?? '...'} destinasi terdaftar.</p>
        </div>
        <Link href="/admin/destinasi/baru">
          <Button>
            <Plus size={16} />
            Tambah Destinasi
          </Button>
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(q.trim());
        }}
        className="relative max-w-md"
      >
        <Search size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari destinasi..."
          className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
        />
      </form>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-bold tracking-wide text-slate-500 uppercase">
              <th className="px-5 py-3.5">Destinasi</th>
              <th className="px-5 py-3.5">Provinsi</th>
              <th className="px-5 py-3.5">Rating</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-16 text-center text-slate-400">
                  <Loader2 size={24} className="mx-auto animate-spin" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-16 text-center text-slate-400">
                  Tidak ada destinasi.
                </td>
              </tr>
            ) : (
              items.map((d) => {
                const province = d.provinceId as Province | null;
                return (
                  <tr key={d._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {d.thumbnail?.url && (
                            <Image src={d.thumbnail.url} alt={d.name.id} fill sizes="64px" className="object-cover" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-800">{d.name.id}</p>
                          <p className="truncate text-xs text-slate-400">{d.regency}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{province?.name?.id ?? '-'}</td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Star size={13} className="fill-amber-400 text-amber-400" />
                        {d.ratingAvg.toFixed(1)}
                        <span className="text-xs font-medium text-slate-400">({d.reviewCount})</span>
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={d.status === 'published' ? 'success' : d.status === 'draft' ? 'warning' : 'outline'}>
                        {d.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Link href={`/admin/destinasi/${d.slug}/edit`}>
                          <Button variant="outline" size="sm" aria-label={`Edit ${d.name.id}`}>
                            <Pencil size={13} />
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => onDelete(d)}
                          disabled={deleting === d.slug}
                          aria-label={`Hapus ${d.name.id}`}
                        >
                          {deleting === d.slug ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-slate-500">
            Halaman {meta.page} dari {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Sebelumnya
            </Button>
            <Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
              Berikutnya
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
