'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, MessageSquarePlus, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label, FieldError } from '@/components/ui/field';
import { StarRating } from '@/components/ui/star-rating';
import { createReview, getReviews } from '@/services/public';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { PaginationMeta, Review } from '@/types';

const reviewSchema = z.object({
  username: z.string().min(2, 'Nama minimal 2 karakter').max(80),
  rating: z.number().int().min(1, 'Pilih rating bintang').max(5),
  comment: z.string().min(5, 'Ulasan minimal 5 karakter').max(2000),
});

type ReviewForm = z.infer<typeof reviewSchema>;

interface ReviewSectionProps {
  slug: string;
  ratingAvg: number;
  reviewCount: number;
}

export function ReviewSection({ slug, ratingAvg, reviewCount }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0 },
  });
  const rating = watch('rating');

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const res = await getReviews(slug, p, 6);
        setReviews((prev) => (p === 1 ? res.items : [...prev, ...res.items]));
        setMeta(res.meta);
      } finally {
        setLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  async function onSubmit(values: ReviewForm) {
    await createReview({ destination: slug, ...values });
    reset({ username: '', rating: 0, comment: '' });
    setSubmitted(true);
    setPage(1);
    await load(1);
  }

  return (
    <section id="ulasan" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold text-slate-900">Ulasan Wisatawan</h2>
        <div className="flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2">
          <StarRating rating={ratingAvg} showValue />
          <span className="text-sm text-slate-500">· {reviewCount} ulasan</span>
        </div>
      </div>

      {/* Form review */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mb-8 rounded-2xl border border-slate-200 bg-slate-50/60 p-6"
      >
        <p className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
          <MessageSquarePlus size={16} className="text-brand-600" />
          Bagikan pengalamanmu
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="username">Nama</Label>
            <Input id="username" placeholder="Nama kamu" {...register('username')} />
            <FieldError message={errors.username?.message} />
          </div>
          <div>
            <Label>Rating</Label>
            <div className="flex h-11 items-center gap-1">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setValue('rating', v, { shouldValidate: true })}
                  aria-label={`Beri ${v} bintang`}
                  className="transition-transform hover:scale-125"
                >
                  <Star
                    size={26}
                    className={cn(
                      v <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    )}
                  />
                </button>
              ))}
            </div>
            <FieldError message={errors.rating?.message} />
          </div>
        </div>
        <div className="mt-4">
          <Label htmlFor="comment">Ulasan</Label>
          <Textarea
            id="comment"
            placeholder="Ceritakan pengalamanmu berkunjung ke sini..."
            {...register('comment')}
          />
          <FieldError message={errors.comment?.message} />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            Kirim Ulasan
          </Button>
          {submitted && (
            <p className="text-sm font-semibold text-jungle-700">Terima kasih atas ulasannya! 🎉</p>
          )}
        </div>
      </form>

      {/* Daftar review */}
      {loading && reviews.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">Memuat ulasan...</p>
      ) : reviews.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          Belum ada ulasan — jadilah yang pertama!
        </p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-jungle-500 text-sm font-extrabold text-white">
                    {(r.username || 'A').charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.username || 'Anonim'}</p>
                    <p className="text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <StarRating rating={r.rating} size={14} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}

      {meta && page < meta.totalPages && (
        <div className="mt-6 text-center">
          <Button
            variant="outline"
            onClick={() => {
              const next = page + 1;
              setPage(next);
              load(next);
            }}
            disabled={loading}
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Muat ulasan lainnya
          </Button>
        </div>
      )}
    </section>
  );
}
