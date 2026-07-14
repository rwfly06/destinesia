'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea, FieldError } from '@/components/ui/field';
import { getProvinces } from '@/services/public';
import { createProvince, updateProvince, deleteProvince, apiErrorMessage } from '@/services/admin';
import type { Province } from '@/types';

const ISLANDS = ['sumatera', 'jawa', 'bali-nusa-tenggara', 'kalimantan', 'sulawesi', 'maluku', 'papua'] as const;

const schema = z.object({
  nameId: z.string().min(2, 'Nama wajib diisi'),
  nameEn: z.string().optional(),
  code: z.string().min(2, 'Kode BPS wajib diisi').max(4),
  island: z.enum(ISLANDS),
  capital: z.string().min(2, 'Ibu kota wajib diisi'),
  lng: z.coerce.number().min(94).max(142),
  lat: z.coerce.number().min(-12).max(7),
  image: z.string().url('URL tidak valid').optional().or(z.literal('')),
  descId: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AdminProvincesPage() {
  const [items, setItems] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Province | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function load() {
    setLoading(true);
    try {
      setItems(await getProvinces());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    reset({ nameId: '', nameEn: '', code: '', island: 'sumatera', capital: '', image: '', descId: '' });
    setShowForm(true);
    setError('');
  }

  function openEdit(p: Province) {
    setEditing(p);
    reset({
      nameId: p.name.id,
      nameEn: p.name.en,
      code: p.code,
      island: p.island as (typeof ISLANDS)[number],
      capital: p.capital,
      lng: (p as unknown as { centroid: { coordinates: [number, number] } }).centroid?.coordinates?.[0],
      lat: (p as unknown as { centroid: { coordinates: [number, number] } }).centroid?.coordinates?.[1],
      image: p.image ?? '',
      descId: p.description?.id ?? '',
    });
    setShowForm(true);
    setError('');
  }

  async function onSubmit(v: FormValues) {
    setError('');
    const body = {
      name: { id: v.nameId, en: v.nameEn || v.nameId },
      code: v.code,
      island: v.island,
      capital: v.capital,
      centroid: [v.lng, v.lat],
      image: v.image || null,
      description: v.descId ? { id: v.descId, en: v.descId } : undefined,
    };
    try {
      if (editing) await updateProvince(editing.slug, body);
      else await createProvince(body);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  async function onDelete(p: Province) {
    if (!window.confirm(`Hapus provinsi "${p.name.id}"?`)) return;
    setDeleting(p.slug);
    try {
      await deleteProvince(p.slug);
      await load();
    } catch (err) {
      alert(apiErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Provinsi</h1>
          <p className="mt-1 text-sm text-slate-500">{items.length} provinsi Indonesia.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Tambah Provinsi
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border-2 border-brand-200 bg-brand-50/40 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              {editing ? `Edit: ${editing.name.id}` : 'Provinsi Baru'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white">
              <X size={18} />
            </button>
          </div>
          {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="nameId">Nama (ID) *</Label>
              <Input id="nameId" {...register('nameId')} />
              <FieldError message={errors.nameId?.message} />
            </div>
            <div>
              <Label htmlFor="nameEn">Nama (EN)</Label>
              <Input id="nameEn" {...register('nameEn')} />
            </div>
            <div>
              <Label htmlFor="code">Kode BPS *</Label>
              <Input id="code" placeholder="cth. 73" {...register('code')} />
              <FieldError message={errors.code?.message} />
            </div>
            <div>
              <Label htmlFor="island">Pulau *</Label>
              <Select id="island" {...register('island')}>
                {ISLANDS.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="capital">Ibu Kota *</Label>
              <Input id="capital" {...register('capital')} />
              <FieldError message={errors.capital?.message} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="lng">Longitude *</Label>
                <Input id="lng" type="number" step="any" {...register('lng')} />
              </div>
              <div>
                <Label htmlFor="lat">Latitude *</Label>
                <Input id="lat" type="number" step="any" {...register('lat')} />
              </div>
            </div>
            <div className="md:col-span-3">
              <Label htmlFor="image">URL Gambar Banner</Label>
              <Input id="image" placeholder="https://..." {...register('image')} />
              <FieldError message={errors.image?.message} />
            </div>
            <div className="md:col-span-3">
              <Label htmlFor="descId">Deskripsi</Label>
              <Textarea id="descId" className="min-h-20" {...register('descId')} />
            </div>
          </div>
          <Button type="submit" className="mt-4" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {editing ? 'Simpan Perubahan' : 'Buat Provinsi'}
          </Button>
        </form>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center text-slate-400">
          <Loader2 size={28} className="animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-bold tracking-wide text-slate-500 uppercase">
                <th className="px-5 py-3.5">Provinsi</th>
                <th className="px-5 py-3.5">Pulau</th>
                <th className="px-5 py-3.5">Ibu Kota</th>
                <th className="px-5 py-3.5">Destinasi</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-bold text-slate-800">{p.name.id}</td>
                  <td className="px-5 py-3 text-slate-600 capitalize">{p.island.replace(/-/g, ' ')}</td>
                  <td className="px-5 py-3 text-slate-600">{p.capital}</td>
                  <td className="px-5 py-3 font-semibold text-brand-700">{p.placeCount}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                        <Pencil size={12} />
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => onDelete(p)} disabled={deleting === p.slug}>
                        {deleting === p.slug ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
