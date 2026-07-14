import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, Clock3 } from 'lucide-react';
import { formatDate } from '@/lib/format';
import type { Article } from '@/types';

export function ArticleCard({ article: a }: { article: Article }) {
  return (
    <Link
      href={`/artikel/${a.slug}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative h-44 overflow-hidden">
        {a.thumbnail && (
          <Image
            src={a.thumbnail}
            alt={a.title.id}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        )}
        {a.tags[0] && (
          <span className="absolute top-3 left-3 rounded-full bg-brand-600/90 px-2.5 py-0.5 text-xs font-bold text-white capitalize backdrop-blur-sm">
            {a.tags[0]}
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-1">
            <CalendarDays size={13} />
            {formatDate(a.publishedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock3 size={13} />
            {a.readingTimeMinutes} mnt baca
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 transition-colors group-hover:text-brand-700">
          {a.title.id}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500">{a.excerpt?.id}</p>
        <p className="mt-3 text-xs font-semibold text-slate-600">Oleh {a.authorName}</p>
      </div>
    </Link>
  );
}
