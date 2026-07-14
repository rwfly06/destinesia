'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { ArticleForm } from '@/components/admin/article-form';
import { adminApi } from '@/lib/api';
import type { ApiEnvelope, Article } from '@/types';

export default function EditArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .get<ApiEnvelope<Article>>(`/articles/${slug}`)
      .then((res) => setArticle(res.data.data))
      .catch(() => setError('Artikel tidak ditemukan'));
  }, [slug]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/artikel" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
          <ArrowLeft size={13} />
          Kembali ke daftar
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit Artikel</h1>
      </div>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}
      {!article && !error && (
        <div className="flex h-40 items-center justify-center text-slate-400">
          <Loader2 size={28} className="animate-spin" />
        </div>
      )}
      {article && <ArticleForm initial={article} />}
    </div>
  );
}
