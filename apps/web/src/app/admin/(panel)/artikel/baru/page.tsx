'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ArticleForm } from '@/components/admin/article-form';

export default function NewArticlePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/artikel" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
          <ArrowLeft size={13} />
          Kembali ke daftar
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Tulis Artikel Baru</h1>
      </div>
      <ArticleForm />
    </div>
  );
}
