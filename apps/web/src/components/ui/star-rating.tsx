import { Star, StarHalf } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  size?: number;
  className?: string;
  showValue?: boolean;
}

/** Bintang rating 0–5 dengan dukungan setengah bintang. */
export function StarRating({ rating, size = 16, className, showValue = false }: StarRatingProps) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.25 && rating - full < 0.75;
  const rounded = rating - full >= 0.75 ? full + 1 : full;

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {Array.from({ length: 5 }, (_, i) => {
        if (i < rounded || (i === full && rating - full >= 0.75)) {
          return <Star key={i} size={size} className="fill-amber-400 text-amber-400" />;
        }
        if (i === full && hasHalf) {
          return (
            <span key={i} className="relative inline-flex">
              <Star size={size} className="text-slate-300" />
              <StarHalf size={size} className="absolute inset-0 fill-amber-400 text-amber-400" />
            </span>
          );
        }
        return <Star key={i} size={size} className="text-slate-300" />;
      })}
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-slate-700">{rating.toFixed(1)}</span>
      )}
    </span>
  );
}
