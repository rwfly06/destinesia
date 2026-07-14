import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CalendarClock, CheckCircle2, Clock, ExternalLink, Eye, Globe, Landmark, Lightbulb,
  MapPin, Navigation, Phone, Sun, Tag,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { SectionHeading } from '@/components/shared/section-heading';
import { GalleryLightbox } from '@/components/destination/gallery-lightbox';
import { ReviewSection } from '@/components/destination/review-section';
import { DestinationCard } from '@/components/destination/destination-card';
import { formatCompact, DAY_NAMES } from '@/lib/format';
import { getDestination } from '@/services/public';
import type { Category, Facility, Province } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const d = await getDestination(slug);
    return {
      title: `${d.name.id} — ${(d.provinceId as Province).name.id}`,
      description: d.shortDescription.id,
      openGraph: {
        title: d.name.id,
        description: d.shortDescription.id,
        images: d.thumbnail?.url ? [{ url: d.thumbnail.url }] : undefined,
      },
    };
  } catch {
    return { title: 'Destinasi tidak ditemukan' };
  }
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const d = await getDestination(slug).catch(() => null);
  if (!d) notFound();

  const province = d.provinceId as Province;
  const category = d.categoryId as Category;
  const facilities = (d.facilityIds ?? []) as Facility[];
  const [lng, lat] = d.location.coordinates;
  const today = new Date().getDay();
  const mapsEmbed = `https://maps.google.com/maps?q=${lat},${lng}&z=13&output=embed`;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 md:px-6">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">Beranda</Link>
        <span>/</span>
        <Link href="/destinasi" className="hover:text-brand-600">Destinasi</Link>
        <span>/</span>
        <Link href={`/provinsi/${province.slug}`} className="hover:text-brand-600">
          {province.name.id}
        </Link>
        <span>/</span>
        <span className="text-slate-600">{d.name.id}</span>
      </nav>

      {/* Galeri */}
      <GalleryLightbox images={d.gallery ?? []} title={d.name.id} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Konten utama */}
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>
              <DynamicIcon name={category.icon} size={12} />
              {category.name.id}
            </Badge>
            {d.isFeatured && <Badge variant="secondary">Unggulan</Badge>}
            {d.isHiddenGem && <Badge variant="accent">Hidden Gem</Badge>}
            {d.operationalStatus !== 'open' && <Badge variant="danger">Tutup Sementara</Badge>}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            {d.name.id}
          </h1>
          <p className="mt-1 text-lg text-slate-400">{d.name.en}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <MapPin size={15} className="text-brand-500" />
              {d.regency}, {province.name.id}
            </span>
            <span className="flex items-center gap-1.5">
              <StarRating rating={d.ratingAvg} size={14} />
              <strong className="text-slate-700">{d.ratingAvg.toFixed(1)}</strong>
              ({d.reviewCount} ulasan)
            </span>
            <span className="flex items-center gap-1.5">
              <Eye size={15} />
              {formatCompact(d.viewCount)}x dilihat
            </span>
          </div>

          {/* Deskripsi */}
          <section className="mt-8">
            <h2 className="mb-3 text-2xl font-extrabold text-slate-900">Tentang Destinasi</h2>
            {d.description.id.split('\n\n').map((para, i) => (
              <p key={i} className="mb-4 leading-relaxed text-slate-600">{para}</p>
            ))}
          </section>

          {/* Sejarah */}
          {d.history?.id && (
            <section className="mt-8 rounded-2xl border border-brand-100 bg-brand-50/50 p-6">
              <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <Landmark size={20} className="text-brand-600" />
                Sejarah
              </h2>
              <p className="leading-relaxed text-slate-600">{d.history.id}</p>
            </section>
          )}

          {/* Aktivitas */}
          {d.activities.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-2xl font-extrabold text-slate-900">Aktivitas Seru</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {d.activities.map((a, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-jungle-500" />
                    {a.id}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Fasilitas */}
          {facilities.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-2xl font-extrabold text-slate-900">Fasilitas</h2>
              <div className="flex flex-wrap gap-2.5">
                {facilities.map((f) => (
                  <span key={f.slug} className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
                    <DynamicIcon name={f.icon} size={14} className="text-brand-600" />
                    {f.name.id}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Tips */}
          {d.tips.length > 0 && (
            <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <Lightbulb size={20} className="text-amber-500" />
                Tips Berkunjung
              </h2>
              <ul className="space-y-2.5">
                {d.tips.map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {t.id}
                  </li>
                ))}
              </ul>
              {d.bestTimeToVisit?.id && (
                <p className="mt-4 flex items-start gap-2 border-t border-amber-200 pt-4 text-sm font-semibold text-slate-700">
                  <Sun size={16} className="mt-0.5 shrink-0 text-sunset-500" />
                  Waktu terbaik berkunjung: {d.bestTimeToVisit.id}
                </p>
              )}
            </section>
          )}

          {/* Tags */}
          {d.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <Tag size={15} className="text-slate-400" />
              {d.tags.map((t) => (
                <Link key={t} href={`/destinasi?q=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 hover:bg-brand-50 hover:text-brand-700">
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {/* Ulasan */}
          <div className="mt-12">
            <ReviewSection slug={d.slug} ratingAvg={d.ratingAvg} reviewCount={d.reviewCount} />
          </div>
        </article>

        {/* Sidebar info */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {/* Jam buka */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-900 uppercase">
              <Clock size={16} className="text-brand-600" />
              Jam Operasional
            </h3>
            <ul className="space-y-1.5">
              {d.openingHours.map((h) => (
                <li
                  key={h.day}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm ${
                    h.day === today ? 'bg-brand-50 font-bold text-brand-800' : 'text-slate-500'
                  }`}
                >
                  <span>{DAY_NAMES[h.day]}</span>
                  <span>{h.isClosed ? 'Tutup' : `${h.open}–${h.close}`}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Lokasi + Maps */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="p-6 pb-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                <MapPin size={16} className="text-red-500" />
                Lokasi
              </h3>
              <p className="text-sm leading-relaxed text-slate-500">{d.address}</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <CalendarClock size={13} />
                Koordinat: {lat.toFixed(4)}, {lng.toFixed(4)}
              </p>
            </div>
            <iframe
              src={mapsEmbed}
              title={`Peta lokasi ${d.name.id}`}
              className="h-56 w-full border-t border-slate-100"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className="space-y-2 p-4">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-jungle-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-jungle-700"
              >
                <Navigation size={15} />
                Rute ke Lokasi Ini
              </a>
              <a
                href={d.googleMapsUrl ?? `https://maps.google.com/?q=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700"
              >
                Buka di Google Maps
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Kontak */}
          {(d.contact?.phone || d.website) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-sm font-extrabold tracking-wide text-slate-900 uppercase">Kontak</h3>
              <ul className="space-y-2.5 text-sm">
                {d.contact?.phone && (
                  <li className="flex items-center gap-2.5 text-slate-600">
                    <Phone size={15} className="text-brand-500" />
                    {d.contact.phone}
                  </li>
                )}
                {d.website && (
                  <li className="flex items-center gap-2.5">
                    <Globe size={15} className="text-brand-500" />
                    <a href={d.website} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
                      Website resmi
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Destinasi serupa */}
      {d.similar && d.similar.length > 0 && (
        <section className="mt-16">
          <SectionHeading eyebrow="Rekomendasi" title="Destinasi Serupa" href="/destinasi" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {d.similar.map((s) => (
              <DestinationCard key={s._id} destination={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
