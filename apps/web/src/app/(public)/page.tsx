import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Landmark, Map, MapPin, MessageSquareQuote, Newspaper, Quote } from 'lucide-react';
import { Hero } from '@/components/home/hero';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeading } from '@/components/shared/section-heading';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { DestinationCard } from '@/components/destination/destination-card';
import { ArticleCard } from '@/components/article/article-card';
import { StarRating } from '@/components/ui/star-rating';
import { formatCompact } from '@/lib/format';
import {
  getArticles,
  getCategories,
  getDestinations,
  getProvinces,
  getStatsOverview,
} from '@/services/public';
import { api } from '@/lib/api';
import type { ApiEnvelope, Review } from '@/types';

export const dynamic = 'force-dynamic';

async function getTestimonials(): Promise<Review[]> {
  const res = await api.get<ApiEnvelope<Review[]>>('/reviews', {
    params: { limit: 3, sort: 'highest' },
  });
  return res.data.data;
}

export default async function HomePage() {
  const [stats, featured, categories, provinces, articles, testimonials] = await Promise.all([
    getStatsOverview().catch(() => null),
    getDestinations({ featured: 'true', limit: 8, sort: 'rating' }).catch(() => ({ items: [] })),
    getCategories().catch(() => []),
    getProvinces().catch(() => []),
    getArticles({ limit: 3 }).catch(() => ({ items: [] })),
    getTestimonials().catch(() => []),
  ]);

  const topProvinces = [...provinces].sort((a, b) => b.placeCount - a.placeCount).slice(0, 6);

  const statItems = stats
    ? [
        { label: 'Destinasi Wisata', value: `${stats.destinations}+`, icon: MapPin },
        { label: 'Provinsi Indonesia', value: String(stats.provinces), icon: Map },
        { label: 'Artikel & Panduan', value: `${stats.articles}+`, icon: Newspaper },
        { label: 'Ulasan Wisatawan', value: formatCompact(stats.reviews), icon: MessageSquareQuote },
      ]
    : [];

  return (
    <>
      <Hero />

      {/* Statistik */}
      {stats && (
        <section className="relative z-10 -mt-2 bg-white">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <Reveal>
              <div className="grid grid-cols-2 gap-6 rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-brand-950/5 md:grid-cols-4 md:p-10">
                {statItems.map((s) => (
                  <div key={s.label} className="flex flex-col items-center text-center">
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                      <s.icon size={22} />
                    </span>
                    <p className="text-3xl font-extrabold tracking-tight text-slate-900">{s.value}</p>
                    <p className="mt-1 text-sm font-medium text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Destinasi Populer */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="Destinasi Populer"
            title="Favorit Para Penjelajah"
            description="Destinasi pilihan dengan rating tertinggi dari seluruh penjuru Nusantara."
            href="/destinasi"
          />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.items.map((d, i) => (
            <Reveal key={d._id} delay={Math.min(i * 0.06, 0.3)}>
              <DestinationCard destination={d} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Kategori */}
      <section className="pattern-dots bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Kategori Wisata"
              title="Mau Liburan Seperti Apa?"
              description="Pilih gaya petualanganmu — dari pantai sampai hidden gem."
              href="/kategori"
              align="center"
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.slice(0, 10).map((c, i) => (
              <Reveal key={c._id} delay={Math.min(i * 0.04, 0.3)}>
                <Link
                  href={`/kategori/${c.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-jungle-50 text-brand-600 transition-transform group-hover:scale-110">
                    <DynamicIcon name={c.icon} size={26} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-900">{c.name.id}</span>
                    <span className="mt-0.5 block text-xs text-slate-400">{c.placeCount} destinasi</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Provinsi Populer */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="Jelajah Provinsi"
            title="Provinsi dengan Destinasi Terbanyak"
            description="Setiap provinsi punya cerita — mulailah dari yang paling kaya destinasi."
            href="/provinsi"
          />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topProvinces.map((p, i) => (
            <Reveal key={p._id} delay={Math.min(i * 0.05, 0.25)}>
              <Link
                href={`/provinsi/${p.slug}`}
                className="group relative block h-52 overflow-hidden rounded-2xl shadow-md"
              >
                {p.image && (
                  <Image
                    src={p.image}
                    alt={p.name.id}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-white/70 capitalize">
                      <Landmark size={13} />
                      Pulau {p.island.replace(/-/g, ' ')}
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-white">{p.name.id}</h3>
                  </div>
                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                    {p.placeCount} destinasi
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Artikel Terbaru */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Artikel Terbaru"
              title="Inspirasi & Panduan Perjalanan"
              description="Tips, itinerary, dan cerita perjalanan dari tim Destinesia."
              href="/artikel"
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {articles.items.map((a, i) => (
              <Reveal key={a._id} delay={Math.min(i * 0.06, 0.2)}>
                <ArticleCard article={a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimoni */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Testimoni"
              title="Kata Mereka yang Sudah Menjelajah"
              align="center"
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => {
              const place = typeof t.placeId === 'object' ? t.placeId : null;
              return (
                <Reveal key={t._id} delay={Math.min(i * 0.07, 0.25)}>
                  <figure className="relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                    <Quote size={36} className="absolute top-5 right-6 text-brand-100" />
                    <StarRating rating={t.rating} />
                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                      “{t.comment}”
                    </blockquote>
                    <figcaption className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-sm font-bold text-slate-900">{t.username}</p>
                      {place && (
                        <Link
                          href={`/destinasi/${place.slug}`}
                          className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                        >
                          <MapPin size={12} />
                          {place.name.id}
                        </Link>
                      )}
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-4 md:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-jungle-600 px-8 py-14 text-center text-white shadow-xl md:px-16">
            <div className="pattern-dots absolute inset-0 opacity-30" />
            <div className="relative">
              <h2 className="text-balance text-3xl font-extrabold md:text-4xl">
                Siap Memulai Petualanganmu?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-white/85">
                Ribuan pesona Nusantara menunggumu. Temukan destinasi berikutnya sekarang —
                gratis, lengkap, dan selalu terbaru.
              </p>
              <Link
                href="/destinasi"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-extrabold text-brand-700 shadow-lg transition-transform hover:scale-105"
              >
                Jelajahi Semua Destinasi
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
