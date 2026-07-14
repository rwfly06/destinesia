import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'Lihat semua',
  align = 'left',
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-wrap items-end justify-between gap-4',
        align === 'center' && 'flex-col items-center text-center'
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <p className="mb-2 text-sm font-bold tracking-widest text-brand-600 uppercase">{eyebrow}</p>
        )}
        <h2 className="text-balance text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-3 text-slate-500">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700"
        >
          {linkLabel}
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
