import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Clock3, MapPin, UserRound } from 'lucide-react';
import { ArticleCard } from '@/components/article/article-card';
import { SectionHeading } from '@/components/shared/section-heading';
import { formatDate } from '@/lib/format';
import { getArticle } from '@/services/public';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const a = await getArticle(slug);
    return {
      title: a.title.id,
      description: a.excerpt?.id,
      openGraph: {
        type: 'article',
        title: a.title.id,
        description: a.excerpt?.id,
        images: a.thumbnail ? [{ url: a.thumbnail }] : undefined,
        publishedTime: a.publishedAt,
        authors: [a.authorName],
      },
    };
  } catch {
    return { title: 'Artikel tidak ditemukan' };
  }
}

/** Render konten markdown ringan: ## heading, - list, paragraf. */
function renderContent(content: string) {
  const blocks = content.split('\n\n');
  return blocks.map((block, i) => {
    if (block.startsWith('## ')) {
      return <h2 key={i}>{block.slice(3)}</h2>;
    }
    if (block.split('\n').every((l) => l.startsWith('- '))) {
      return (
        <ul key={i}>
          {block.split('\n').map((l, j) => (
            <li key={j}>{l.slice(2)}</li>
          ))}
        </ul>
      );
    }
    return <p key={i}>{block}</p>;
  });
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug).catch(() => null);
  if (!article) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 pb-16 md:px-6">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">Beranda</Link>
        <span>/</span>
        <Link href="/artikel" className="hover:text-brand-600">Artikel</Link>
        <span>/</span>
        <span className="line-clamp-1 text-slate-600">{article.title.id}</span>
      </nav>

      <div className="flex flex-wrap gap-2">
        {article.tags.map((t) => (
          <Link
            key={t}
            href={`/artikel?tag=${encodeURIComponent(t)}`}
            className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 capitalize hover:bg-brand-100"
          >
            #{t}
          </Link>
        ))}
      </div>

      <h1 className="text-balance mt-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
        {article.title.id}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
        <span className="flex items-center gap-1.5 font-semibold text-slate-700">
          <UserRound size={15} className="text-brand-500" />
          {article.authorName}
        </span>
        <span className="flex items-center gap-1.5">
          <CalendarDays size={15} />
          {formatDate(article.publishedAt)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock3 size={15} />
          {article.readingTimeMinutes} menit baca
        </span>
      </div>

      {article.thumbnail && (
        <div className="relative mt-8 h-72 overflow-hidden rounded-2xl md:h-[420px]">
          <Image
            src={article.thumbnail}
            alt={article.title.id}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      <article className="prose-article mt-8">{renderContent(article.content.id)}</article>

      {article.relatedPlaceSlugs.length > 0 && (
        <div className="mt-10 rounded-2xl border border-jungle-200 bg-jungle-50/60 p-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <MapPin size={18} className="text-jungle-600" />
            Destinasi yang dibahas di artikel ini
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {article.relatedPlaceSlugs.map((s) => (
              <Link
                key={s}
                href={`/destinasi/${s}`}
                className="rounded-full border border-jungle-300 bg-white px-4 py-1.5 text-xs font-bold text-jungle-800 capitalize transition-colors hover:bg-jungle-600 hover:text-white"
              >
                {s.replace(/-/g, ' ')}
              </Link>
            ))}
          </div>
        </div>
      )}

      {article.related && article.related.length > 0 && (
        <section className="mt-16">
          <SectionHeading eyebrow="Baca Juga" title="Artikel Terkait" href="/artikel" />
          <div className="grid gap-6 md:grid-cols-3">
            {article.related.map((a) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
