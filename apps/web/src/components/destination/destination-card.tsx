import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Navigation, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Category, Destination, Province } from '@/types';

interface DestinationCardProps {
  destination: Destination;
  priority?: boolean;
}

/** URL petunjuk arah Google Maps menuju koordinat destinasi. */
export const directionsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function DestinationCard({ destination: d, priority = false }: DestinationCardProps) {
  const province = d.provinceId as Province | null;
  const category = d.categoryId as Category | null;
  const [lng, lat] = d.location?.coordinates ?? [null, null];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl">
      {/* Link overlay — seluruh kartu bisa diklik menuju halaman detail */}
      <Link
        href={`/destinasi/${d.slug}`}
        className="absolute inset-0 z-10"
        aria-label={`Lihat detail ${d.name.id}`}
      />

      <div className="relative h-48 overflow-hidden">
        {d.thumbnail?.url ? (
          <Image
            src={d.thumbnail.url}
            alt={d.name.id}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-100 to-jungle-100">
            <MapPin className="text-brand-300" size={40} />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {category && (
            <Badge variant="dark" className="shadow-sm">
              {category.name.id}
            </Badge>
          )}
          {d.isHiddenGem && (
            <Badge variant="accent" className="shadow-sm">
              Hidden Gem
            </Badge>
          )}
        </div>
        <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          {d.ratingAvg > 0 ? d.ratingAvg.toFixed(1) : 'Baru'}
          {d.reviewCount > 0 && <span className="font-medium text-slate-400">({d.reviewCount})</span>}
        </div>
      </div>

      <div className="p-5">
        <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-brand-700">
          {d.name.id}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
          <MapPin size={13} className="shrink-0 text-brand-500" />
          <span className="line-clamp-1">
            {d.regency}
            {province ? `, ${province.name.id}` : ''}
          </span>
        </p>
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {d.shortDescription.id}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          {lat !== null && lng !== null ? (
            <a
              href={directionsUrl(lat, lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 inline-flex items-center gap-1.5 rounded-lg bg-jungle-50 px-3 py-1.5 text-xs font-bold text-jungle-700 transition-colors hover:bg-jungle-600 hover:text-white"
              aria-label={`Petunjuk arah ke ${d.name.id} via Google Maps`}
            >
              <Navigation size={13} />
              Rute
            </a>
          ) : (
            <span />
          )}
          <span className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
            Detail
          </span>
        </div>
      </div>
    </div>
  );
}
