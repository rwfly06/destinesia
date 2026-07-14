'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea, FieldError } from '@/components/ui/field';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { getCategories } from '@/services/public';
import { createCategory, updateCategory, deleteCategory, apiErrorMessage } from '@/services/admin';
import type { Category } from '@/types';

const schema = z.object({
  nameId: z.string().min(2, 'Nama wajib diisi'),
  nameEn: z.string().optional(),
  icon: z.string().optional(),
  order: z.coerce.number().int().optional(),
  descId: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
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
      setItems(await getCategories());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    reset({ nameId: '', nameEn: '', icon: 'map-pin', order: items.length + 1, descId: '' });
    setShowForm(true);
    setError('');
  }

  function openEdit(c: Category) {
    setEditing(c);
    reset({
      nameId: c.name.id,
      nameEn: c.name.en,
      icon: c.icon,
      order: c.order,
      descId: c.description?.id ?? '',
    });
    setShowForm(true);
    setError('');
  }

  async function onSubmit(v: FormValues) {
    setError('');
    const body = {
      name: { id: v.nameId, en: v.nameEn || v.nameId },
      icon: v.icon || 'map-pin',
      order: v.order,
      description: v.descId ? { id: v.descId, en: v.descId } : undefined,
    };
    try {
      if (editing) await updateCategory(editing.slug, body);
      else await createCategory(body);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  async function onDelete(c: Category) {
    if (!window.confirm(`Hapus kategori "${c.name.id}"?`)) return;
    setDeleting(c.slug);
    try {
      await deleteCategory(c.slug);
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
          <h1 className="text-2xl font-extrabold text-slate-900">Kategori</h1>
          <p className="mt-1 text-sm text-slate-500">{items.length} kategori wisata.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Tambah Kategori
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border-2 border-brand-200 bg-brand-50/40 p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              {editing ? `Edit: ${editing.name.id}` : 'Kategori Baru'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white">
              <X size={18} />
            </button>
          </div>
          {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          <div className="grid gap-4 md:grid-cols-2">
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
              <Label htmlFor="icon">Ikon (nama lucide)</Label>
              <Input id="icon" placeholder="waves, mountain, gem..." {...register('icon')} />
            </div>
            <div>
              <Label htmlFor="order">Urutan</Label>
              <Input id="order" type="number" {...register('order')} />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="descId">Deskripsi</Label>
              <Textarea id="descId" className="min-h-20" {...register('descId')} />
            </div>
          </div>
          <Button type="submit" className="mt-4" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {editing ? 'Simpan Perubahan' : 'Buat Kategori'}
          </Button>
        </form>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center text-slate-400">
          <Loader2 size={28} className="animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <div key={c._id} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-jungle-50 text-brand-600">
                <DynamicIcon name={c.icon} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">{c.name.id}</p>
                <p className="text-xs text-slate-400">{c.placeCount} destinasi · urutan {c.order}</p>
                <div className="mt-3 flex gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                    <Pencil size={12} />
                    Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => onDelete(c)} disabled={deleting === c.slug}>
                    {deleting === c.slug ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
