'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea, FieldError } from '@/components/ui/field';
import { getCategories, getFacilities, getProvinces } from '@/services/public';
import { createDestination, updateDestination, uploadImage, apiErrorMessage } from '@/services/admin';
import type { Category, Destination, Facility, Province } from '@/types';

const schema = z.object({
  nameId: z.string().min(2, 'Nama wajib diisi'),
  nameEn: z.string().optional(),
  category: z.string().min(1, 'Pilih kategori'),
  province: z.string().min(1, 'Pilih provinsi'),
  regency: z.string().min(2, 'Kabupaten/kota wajib diisi'),
  district: z.string().optional(),
  address: z.string().min(5, 'Alamat wajib diisi (min 5 karakter)'),
  lat: z.coerce.number().min(-12, 'Lat -12..7').max(7, 'Lat -12..7'),
  lng: z.coerce.number().min(94, 'Lng 94..142').max(142, 'Lng 94..142'),
  shortDescId: z.string().min(10, 'Deskripsi singkat min 10 karakter').max(300),
  descId: z.string().min(30, 'Deskripsi min 30 karakter'),
  historyId: z.string().optional(),
  thumbnailUrl: z.string().url('URL tidak valid').optional().or(z.literal('')),
  openTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format HH:MM'),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format HH:MM'),
  bestTime: z.string().optional(),
  activitiesText: z.string().optional(),
  tipsText: z.string().optional(),
  tags: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']),
  isFeatured: z.boolean(),
  isHiddenGem: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface DestinationFormProps {
  initial?: Destination;
}

const lines = (s?: string) =>
  (s ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

export function DestinationForm({ initial }: DestinationFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>(
    ((initial?.facilityIds ?? []) as Facility[]).map((f) => f.slug ?? String(f))
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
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
          nameId: initial.name.id,
          nameEn: initial.name.en,
          category: (initial.categoryId as Category)?.slug ?? '',
          province: (initial.provinceId as Province)?.slug ?? '',
          regency: initial.regency,
          district: initial.district ?? '',
          address: initial.address,
          lat: initial.location.coordinates[1],
          lng: initial.location.coordinates[0],
          shortDescId: initial.shortDescription.id,
          descId: initial.description.id,
          historyId: initial.history?.id ?? '',
          thumbnailUrl: initial.thumbnail?.url ?? '',
          openTime: initial.openingHours?.[1]?.open ?? '08:00',
          closeTime: initial.openingHours?.[1]?.close ?? '17:00',
          bestTime: initial.bestTimeToVisit?.id ?? '',
          activitiesText: (initial.activities ?? []).map((a) => a.id).join('\n'),
          tipsText: (initial.tips ?? []).map((t) => t.id).join('\n'),
          tags: (initial.tags ?? []).join(', '),
          status: initial.status,
          isFeatured: initial.isFeatured,
          isHiddenGem: initial.isHiddenGem,
        }
      : {
          status: 'published',
          isFeatured: false,
          isHiddenGem: false,
          openTime: '08:00',
          closeTime: '17:00',
        },
  });

  const thumbnailUrl = watch('thumbnailUrl');

  useEffect(() => {
    Promise.all([getProvinces(), getCategories(), getFacilities()])
      .then(([p, c, f]) => {
        setProvinces(p);
        setCategories(c);
        setFacilities(f);
      })
      .catch(() => setError('Gagal memuat master data'));
  }, []);

  async function onUploadThumbnail(file: File) {
    setUploading(true);
    setError('');
    try {
      const { url } = await uploadImage(file, 'places');
      setValue('thumbnailUrl', url, { shouldValidate: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(v: FormValues) {
    setError('');
    const body = {
      name: { id: v.nameId, en: v.nameEn || v.nameId },
      category: v.category,
      province: v.province,
      regency: v.regency,
      district: v.district || null,
      address: v.address,
      lat: v.lat,
      lng: v.lng,
      shortDescription: { id: v.shortDescId, en: v.shortDescId },
      description: { id: v.descId, en: v.descId },
      history: v.historyId ? { id: v.historyId, en: v.historyId } : undefined,
      thumbnailUrl: v.thumbnailUrl || undefined,
      openingHours: Array.from({ length: 7 }, (_, day) => ({
        day,
        open: v.openTime,
        close: v.closeTime,
        isClosed: false,
      })),
      facilities: selectedFacilities,
      activities: lines(v.activitiesText).map((l) => ({ id: l, en: l })),
      tips: lines(v.tipsText).map((l) => ({ id: l, en: l })),
      bestTimeToVisit: v.bestTime ? { id: v.bestTime, en: v.bestTime } : undefined,
      tags: (v.tags ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: v.status,
      isFeatured: v.isFeatured,
      isHiddenGem: v.isHiddenGem,
    };

    try {
      if (isEdit && initial) await updateDestination(initial.slug, body);
      else await createDestination(body);
      router.push('/admin/destinasi');
      router.refresh();
    } catch (err) {
      setError(apiErrorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function toggleFacility(slug: string) {
    setSelectedFacilities((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      {/* Informasi dasar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-extrabold text-slate-900">Informasi Dasar</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="nameId">Nama Destinasi (ID) *</Label>
            <Input id="nameId" placeholder="cth. Pantai Losari" {...register('nameId')} />
            <FieldError message={errors.nameId?.message} />
          </div>
          <div>
            <Label htmlFor="nameEn">Nama (EN)</Label>
            <Input id="nameEn" placeholder="opsional — default sama dengan ID" {...register('nameEn')} />
          </div>
          <div>
            <Label htmlFor="category">Kategori *</Label>
            <Select id="category" {...register('category')}>
              <option value="">— pilih kategori —</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name.id}</option>
              ))}
            </Select>
            <FieldError message={errors.category?.message} />
          </div>
          <div>
            <Label htmlFor="province">Provinsi *</Label>
            <Select id="province" {...register('province')}>
              <option value="">— pilih provinsi —</option>
              {provinces.map((p) => (
                <option key={p.slug} value={p.slug}>{p.name.id}</option>
              ))}
            </Select>
            <FieldError message={errors.province?.message} />
          </div>
          <div>
            <Label htmlFor="shortDescId">Deskripsi Singkat *</Label>
            <Textarea id="shortDescId" className="min-h-20" placeholder="Ringkasan 1-2 kalimat untuk kartu destinasi" {...register('shortDescId')} />
            <FieldError message={errors.shortDescId?.message} />
          </div>
          <div>
            <Label htmlFor="historyId">Sejarah</Label>
            <Textarea id="historyId" className="min-h-20" placeholder="opsional" {...register('historyId')} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="descId">Deskripsi Lengkap *</Label>
            <Textarea id="descId" className="min-h-36" placeholder="Pisahkan paragraf dengan baris kosong" {...register('descId')} />
            <FieldError message={errors.descId?.message} />
          </div>
        </div>
      </section>

      {/* Lokasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-extrabold text-slate-900">Lokasi</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="regency">Kabupaten/Kota *</Label>
            <Input id="regency" placeholder="cth. Kota Makassar" {...register('regency')} />
            <FieldError message={errors.regency?.message} />
          </div>
          <div>
            <Label htmlFor="district">Kecamatan</Label>
            <Input id="district" placeholder="opsional" {...register('district')} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="address">Alamat Lengkap *</Label>
            <Input id="address" placeholder="Jalan, desa/kelurahan, kecamatan..." {...register('address')} />
            <FieldError message={errors.address?.message} />
          </div>
          <div>
            <Label htmlFor="lat">Latitude *</Label>
            <Input id="lat" type="number" step="any" placeholder="-5.1445" {...register('lat')} />
            <FieldError message={errors.lat?.message} />
          </div>
          <div>
            <Label htmlFor="lng">Longitude *</Label>
            <Input id="lng" type="number" step="any" placeholder="119.4072" {...register('lng')} />
            <FieldError message={errors.lng?.message} />
          </div>
        </div>
      </section>

      {/* Thumbnail */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-extrabold text-slate-900">Thumbnail</h2>
        <div className="flex flex-wrap items-start gap-5">
          <div className="relative h-36 w-56 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {thumbnailUrl ? (
              <Image src={thumbnailUrl} alt="Pratinjau thumbnail" fill sizes="224px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-xs text-slate-400">Belum ada gambar</span>
            )}
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <Label htmlFor="thumbnailUrl">URL Gambar</Label>
              <Input id="thumbnailUrl" placeholder="https://..." {...register('thumbnailUrl')} />
              <FieldError message={errors.thumbnailUrl?.message} />
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadThumbnail(f);
              }}
            />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
              Upload ke MinIO
            </Button>
          </div>
        </div>
      </section>

      {/* Detail kunjungan */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-extrabold text-slate-900">Detail Kunjungan</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="openTime">Jam Buka *</Label>
            <Input id="openTime" type="time" {...register('openTime')} />
            <FieldError message={errors.openTime?.message} />
          </div>
          <div>
            <Label htmlFor="closeTime">Jam Tutup *</Label>
            <Input id="closeTime" type="time" {...register('closeTime')} />
            <FieldError message={errors.closeTime?.message} />
          </div>
          <div>
            <Label htmlFor="bestTime">Waktu Terbaik Berkunjung</Label>
            <Input id="bestTime" placeholder="cth. April–Oktober saat musim kemarau" {...register('bestTime')} />
          </div>
          <div className="md:col-span-3">
            <Label>Fasilitas</Label>
            <div className="flex flex-wrap gap-2">
              {facilities.map((f) => {
                const active = selectedFacilities.includes(f.slug);
                return (
                  <button
                    key={f.slug}
                    type="button"
                    onClick={() => toggleFacility(f.slug)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-brand-400'
                    }`}
                  >
                    {f.name.id}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-3 grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="activitiesText">Aktivitas (satu per baris)</Label>
              <Textarea id="activitiesText" placeholder={'Berenang di laguna\nBerburu foto sunset'} {...register('activitiesText')} />
            </div>
            <div>
              <Label htmlFor="tipsText">Tips Wisata (satu per baris)</Label>
              <Textarea id="tipsText" placeholder={'Datang pagi hari\nBawa tabir surya'} {...register('tipsText')} />
            </div>
          </div>
          <div className="md:col-span-3">
            <Label htmlFor="tags">Tags (pisahkan dengan koma)</Label>
            <Input id="tags" placeholder="sunset, snorkeling, keluarga" {...register('tags')} />
          </div>
        </div>
      </section>

      {/* Publikasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-extrabold text-slate-900">Publikasi</h2>
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <Label htmlFor="status">Status</Label>
            <Select id="status" className="!w-44" {...register('status')}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
          <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-slate-700">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" {...register('isFeatured')} />
            Destinasi Unggulan
          </label>
          <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-slate-700">
            <input type="checkbox" className="h-4 w-4 accent-sunset-500" {...register('isHiddenGem')} />
            Hidden Gem
          </label>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isEdit ? 'Simpan Perubahan' : 'Buat Destinasi'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Batal
        </Button>
      </div>
    </form>
  );
}
