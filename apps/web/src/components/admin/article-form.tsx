'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea, FieldError } from '@/components/ui/field';
import { createArticle, updateArticle, uploadImage, apiErrorMessage } from '@/services/admin';
import type { Article } from '@/types';

const schema = z.object({
  titleId: z.string().min(5, 'Judul minimal 5 karakter'),
  excerptId: z.string().max(300).optional(),
  contentId: z.string().min(50, 'Konten minimal 50 karakter'),
  thumbnail: z.string().url('URL tidak valid').optional().or(z.literal('')),
  authorName: z.string().optional(),
  tags: z.string().optional(),
  isPublished: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export function ArticleForm({ initial }: { initial?: Article }) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          titleId: initial.title.id,
          excerptId: initial.excerpt?.id ?? '',
          contentId: initial.content.id,
          thumbnail: initial.thumbnail ?? '',
          authorName: initial.authorName,
          tags: initial.tags.join(', '),
          isPublished: initial.isPublished,
        }
      : { isPublished: true },
  });

  const thumbnail = watch('thumbnail');

  async function onUpload(file: File) {
    setUploading(true);
    try {
      const { url } = await uploadImage(file, 'articles');
      setValue('thumbnail', url, { shouldValidate: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(v: FormValues) {
    setError('');
    const body = {
      title: { id: v.titleId, en: v.titleId },
      excerpt: v.excerptId ? { id: v.excerptId, en: v.excerptId } : undefined,
      content: { id: v.contentId, en: v.contentId },
      thumbnail: v.thumbnail || undefined,
      authorName: v.authorName || undefined,
      tags: (v.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
      isPublished: v.isPublished,
    };
    try {
      if (isEdit && initial) await updateArticle(initial.slug, body);
      else await createArticle(body);
      router.push('/admin/artikel');
      router.refresh();
    } catch (err) {
      setError(apiErrorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <Label htmlFor="titleId">Judul *</Label>
          <Input id="titleId" placeholder="Judul artikel yang menarik" {...register('titleId')} />
          <FieldError message={errors.titleId?.message} />
        </div>
        <div>
          <Label htmlFor="excerptId">Ringkasan</Label>
          <Textarea id="excerptId" className="min-h-20" placeholder="Ringkasan singkat (untuk kartu & SEO) — opsional" {...register('excerptId')} />
          <FieldError message={errors.excerptId?.message} />
        </div>
        <div>
          <Label htmlFor="contentId">Konten *</Label>
          <Textarea
            id="contentId"
            className="min-h-72 font-mono text-xs"
            placeholder={'Tulis konten di sini...\n\n## Judul Bagian\n\nParagraf baru dipisah baris kosong.\n\n- poin satu\n- poin dua'}
            {...register('contentId')}
          />
          <FieldError message={errors.contentId?.message} />
          <p className="mt-1 text-xs text-slate-400">
            Mendukung format: <code>## Heading</code>, daftar <code>- item</code>, dan paragraf dipisah baris kosong.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="authorName">Penulis</Label>
            <Input id="authorName" placeholder="default: nama akunmu" {...register('authorName')} />
          </div>
          <div>
            <Label htmlFor="tags">Tags (pisahkan koma)</Label>
            <Input id="tags" placeholder="tips, itinerary, kuliner" {...register('tags')} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-slate-900">Thumbnail</h2>
        <div className="flex flex-wrap items-start gap-5">
          <div className="relative h-32 w-56 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {thumbnail ? (
              <Image src={thumbnail} alt="Pratinjau thumbnail" fill sizes="224px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-xs text-slate-400">Belum ada gambar</span>
            )}
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <Label htmlFor="thumbnail">URL Gambar</Label>
              <Input id="thumbnail" placeholder="https://..." {...register('thumbnail')} />
              <FieldError message={errors.thumbnail?.message} />
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUpload(f);
              }}
            />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
              Upload ke MinIO
            </Button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isEdit ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
        </Button>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" {...register('isPublished')} />
          Terbitkan langsung
        </label>
      </div>
    </form>
  );
}
