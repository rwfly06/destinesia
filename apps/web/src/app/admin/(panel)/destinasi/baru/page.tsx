'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DestinationForm } from '@/components/admin/destination-form';

export default function NewDestinationPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/destinasi" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
          <ArrowLeft size={13} />
          Kembali ke daftar
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Tambah Destinasi</h1>
        <p className="mt-1 text-sm text-slate-500">Lengkapi informasi destinasi wisata baru.</p>
      </div>
      <DestinationForm />
    </div>
  );
}
