'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Eye, FolderTree, Loader2, MessageSquareText, MountainSnow, Newspaper, Star, TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { formatCompact, formatDate } from '@/lib/format';
import { getDashboard } from '@/services/admin';
import type { DashboardStats } from '@/types';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(setStats)
      .catch(() => setError('Gagal memuat statistik dashboard'));
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>;
  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <Loader2 size={28} className="animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Destinasi', value: stats.counts.places, sub: `${stats.counts.published} publik · ${stats.counts.draft} draft`, icon: MountainSnow, color: 'from-brand-500 to-brand-700' },
    { label: 'Artikel', value: stats.counts.articles, sub: 'artikel wisata', icon: Newspaper, color: 'from-jungle-500 to-jungle-700' },
    { label: 'Ulasan', value: stats.counts.reviews, sub: 'dari wisatawan', icon: MessageSquareText, color: 'from-sunset-400 to-sunset-600' },
    { label: 'Total Dilihat', value: stats.counts.totalViews, sub: 'kunjungan halaman detail', icon: Eye, color: 'from-violet-500 to-violet-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Ringkasan konten dan aktivitas Destinesia.</p>
      </div>

      {/* Kartu statistik */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="overflow-hidden">
            <CardContent className="flex items-center gap-4 !p-6">
              <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.color} p-3.5 text-white shadow-md`}>
                <c.icon size={22} />
              </span>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{formatCompact(c.value)}</p>
                <p className="text-xs font-bold text-slate-600">{c.label}</p>
                <p className="text-[11px] text-slate-400">{c.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Destinasi terbaru */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp size={17} className="text-brand-600" />
              Destinasi Terbaru
            </CardTitle>
            <Link href="/admin/destinasi" className="text-xs font-bold text-brand-600 hover:underline">
              Kelola →
            </Link>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-100">
              {stats.latestPlaces.map((p) => (
                <li key={p._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">{p.name.id}</p>
                    <p className="text-xs text-slate-400">{formatDate(p.createdAt)}</p>
                  </div>
                  <Badge variant={p.status === 'published' ? 'success' : 'warning'}>{p.status}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Ulasan terbaru */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquareText size={17} className="text-sunset-500" />
              Ulasan Terbaru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-100">
              {stats.latestReviews.map((r) => {
                const place = typeof r.placeId === 'object' ? r.placeId : null;
                return (
                  <li key={r._id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800">{r.username}</p>
                      <StarRating rating={r.rating} size={13} />
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{r.comment}</p>
                    {place && <p className="mt-0.5 text-[11px] font-semibold text-brand-600">{place.name.id}</p>}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Rating tertinggi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Star size={17} className="text-amber-500" />
              Rating Tertinggi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-100">
              {stats.topRated.map((p, i) => (
                <li key={p._id} className="flex items-center gap-3 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-extrabold text-amber-600">
                    {i + 1}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800">{p.name.id}</p>
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-600">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    {p.ratingAvg.toFixed(1)}
                    <span className="font-medium text-slate-400">({p.reviewCount})</span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Per kategori */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderTree size={17} className="text-jungle-600" />
              Destinasi per Kategori
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {stats.byCategory.map((c) => {
                const max = stats.byCategory[0]?.placeCount || 1;
                return (
                  <li key={c._id}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <DynamicIcon name={c.icon} size={13} className="text-jungle-600" />
                        {c.name.id}
                      </span>
                      <span className="text-slate-500">{c.placeCount}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-jungle-400 to-jungle-600"
                        style={{ width: `${(c.placeCount / max) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
