'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';
import { adminApi } from '@/lib/api';
import { deleteArticle, apiErrorMessage } from '@/services/admin';
import type { ApiEnvelope, Article, PaginationMeta } from '@/types';

export default function AdminArticlesPage() {
  const [items, setItems] = useState<Article[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get<ApiEnvelope<Article[]>>('/articles', {
        params: { page, limit: 10, q: search || undefined },
      });
      setItems(res.data.data);
      setMeta(res.data.meta as PaginationMeta);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function onDelete(a: Article) {
    if (!window.confirm(`Hapus artikel "${a.title.id}"?`)) return;
    setDeleting(a.slug);
    try {
      await deleteArticle(a.slug);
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
          <h1 className="text-2xl font-extrabold text-slate-900">Artikel</h1>
          <p className="mt-1 text-sm text-slate-500">{meta?.total ?? '...'} artikel wisata.</p>
        </div>
        <Link href="/admin/artikel/baru">
          <Button>
            <Plus size={16} />
            Tulis Artikel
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
          placeholder="Cari artikel..."
          className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
        />
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-bold tracking-wide text-slate-500 uppercase">
              <th className="px-5 py-3.5">Judul</th>
              <th className="px-5 py-3.5">Penulis</th>
              <th className="px-5 py-3.5">Terbit</th>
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
                <td colSpan={5} className="px-5 py-16 text-center text-slate-400">Tidak ada artikel.</td>
              </tr>
            ) : (
              items.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50/60">
                  <td className="max-w-xs px-5 py-3">
                    <p className="truncate font-bold text-slate-800">{a.title.id}</p>
                    <p className="truncate text-xs text-slate-400">{a.tags.map((t) => `#${t}`).join(' ')}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{a.authorName}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(a.publishedAt)}</td>
                  <td className="px-5 py-3">
                    <Badge variant={a.isPublished ? 'success' : 'warning'}>
                      {a.isPublished ? 'published' : 'draft'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/admin/artikel/${a.slug}/edit`}>
                        <Button variant="outline" size="sm">
                          <Pencil size={13} />
                          Edit
                        </Button>
                      </Link>
                      <Button variant="danger" size="sm" onClick={() => onDelete(a)} disabled={deleting === a.slug}>
                        {deleting === a.slug ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-slate-500">Halaman {meta.page} dari {meta.totalPages}</p>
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
