'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { DestinationForm } from '@/components/admin/destination-form';
import { adminGetDestination, apiErrorMessage } from '@/services/admin';
import type { Destination } from '@/types';

export default function EditDestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGetDestination(slug)
      .then(setDestination)
      .catch((err) => setError(apiErrorMessage(err)));
  }, [slug]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/destinasi" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
          <ArrowLeft size={13} />
          Kembali ke daftar
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit Destinasi</h1>
        {destination && <p className="mt-1 text-sm text-slate-500">{destination.name.id}</p>}
      </div>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}
      {!destination && !error && (
        <div className="flex h-40 items-center justify-center text-slate-400">
          <Loader2 size={28} className="animate-spin" />
        </div>
      )}
      {destination && <DestinationForm initial={destination} />}
    </div>
  );
}
