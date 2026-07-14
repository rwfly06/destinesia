'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CloudUpload, ImageOff, Loader2, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/field';
import { adminListDestinations, getGalleryByDestination, uploadGalleryImages, deleteGalleryImage, apiErrorMessage } from '@/services/admin';
import type { Destination, GalleryImage } from '@/types';

export default function AdminGalleryPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Destination | null>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const searchDestinations = useCallback(async (keyword: string) => {
    const res = await adminListDestinations({ q: keyword || undefined, limit: 8, sort: 'name' });
    setDestinations(res.items);
  }, []);

  useEffect(() => {
    searchDestinations('');
  }, [searchDestinations]);

  async function selectDestination(d: Destination) {
    setSelected(d);
    setMessage(null);
    setLoadingImages(true);
    try {
      setImages(await getGalleryByDestination(d.slug));
    } catch (err) {
      setMessage({ type: 'err', text: apiErrorMessage(err) });
    } finally {
      setLoadingImages(false);
    }
  }

  async function onUpload(files: FileList | null) {
    if (!files?.length || !selected) return;
    setUploading(true);
    setMessage(null);
    try {
      await uploadGalleryImages(selected.slug, Array.from(files));
      setImages(await getGalleryByDestination(selected.slug));
      setMessage({ type: 'ok', text: `${files.length} gambar berhasil diunggah ke MinIO.` });
    } catch (err) {
      setMessage({ type: 'err', text: apiErrorMessage(err) });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function onDelete(img: GalleryImage) {
    if (!window.confirm('Hapus gambar ini dari galeri?')) return;
    try {
      await deleteGalleryImage(img._id);
      setImages((prev) => prev.filter((i) => i._id !== img._id));
    } catch (err) {
      alert(apiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Galeri Destinasi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola foto galeri — upload banyak gambar sekaligus ke MinIO.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Pemilih destinasi */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:self-start">
          <Label>Pilih Destinasi</Label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchDestinations(q.trim());
            }}
            className="relative"
          >
            <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari destinasi..."
              className="h-10 w-full rounded-xl border border-slate-300 pl-8.5 pr-3 text-sm focus:border-brand-500 focus:outline-none"
            />
          </form>
          <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto">
            {destinations.map((d) => (
              <li key={d._id}>
                <button
                  onClick={() => selectDestination(d)}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    selected?._id === d._id
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {d.name.id}
                  <span className={`block text-xs font-medium ${selected?._id === d._id ? 'text-white/70' : 'text-slate-400'}`}>
                    {d.regency}
                  </span>
                </button>
              </li>
            ))}
            {destinations.length === 0 && (
              <li className="py-6 text-center text-xs text-slate-400">Tidak ditemukan.</li>
            )}
          </ul>
        </div>

        {/* Manajer galeri */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {!selected ? (
            <div className="flex h-72 flex-col items-center justify-center text-slate-300">
              <ImageOff size={48} />
              <p className="mt-3 text-sm font-semibold text-slate-400">
                Pilih destinasi untuk mengelola galerinya
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{selected.name.id}</h2>
                  <p className="text-xs text-slate-400">{images.length} foto di galeri</p>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  className="hidden"
                  onChange={(e) => onUpload(e.target.files)}
                />
                <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 size={15} className="animate-spin" /> : <CloudUpload size={15} />}
                  Upload Gambar (maks 10)
                </Button>
              </div>

              {message && (
                <p
                  className={`mb-4 rounded-xl p-3 text-sm font-semibold ${
                    message.type === 'ok' ? 'bg-jungle-50 text-jungle-800' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {message.text}
                </p>
              )}

              {loadingImages ? (
                <div className="flex h-52 items-center justify-center text-slate-400">
                  <Loader2 size={26} className="animate-spin" />
                </div>
              ) : images.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">Belum ada foto — unggah sekarang.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {images.map((img) => (
                    <div key={img._id} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200">
                      <Image
                        src={img.url}
                        alt={img.caption?.id ?? 'Foto galeri'}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover"
                      />
                      <button
                        onClick={() => onDelete(img)}
                        className="absolute top-2 right-2 rounded-lg bg-red-600/90 p-1.5 text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                        aria-label="Hapus gambar"
                      >
                        <Trash2 size={14} />
                      </button>
                      {img.objectKey && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-bold text-white">
                          MinIO
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
