'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryImage } from '@/types';

interface GalleryLightboxProps {
  images: GalleryImage[];
  title: string;
}

export function GalleryLightbox({ images, title }: GalleryLightboxProps) {
  const [index, setIndex] = useState<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(
    () => setIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const next = useCallback(
    () => setIndex((i) => (i === null ? null : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, close, prev, next]);

  if (!images.length) return null;
  const grid = images.slice(0, 5);

  return (
    <>
      <div className="grid h-72 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl md:h-96">
        {grid.map((img, i) => (
          <button
            key={img._id}
            onClick={() => setIndex(i)}
            className={`group relative overflow-hidden ${
              i === 0 ? 'col-span-4 row-span-2 sm:col-span-2' : 'hidden sm:block'
            }`}
            aria-label={`Lihat foto ${i + 1} dari ${title}`}
          >
            <Image
              src={img.url}
              alt={img.caption?.id || `${title} — foto ${i + 1}`}
              fill
              sizes={i === 0 ? '(max-width: 640px) 100vw, 50vw' : '25vw'}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority={i === 0}
            />
            {i === grid.length - 1 && images.length > 5 && (
              <span className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-sm font-bold text-white">
                +{images.length - 5} foto
              </span>
            )}
            <span className="absolute right-3 bottom-3 hidden rounded-full bg-white/90 p-2 text-slate-700 opacity-0 shadow transition-opacity group-hover:opacity-100 md:block">
              <Expand size={14} />
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {index !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={`Galeri foto ${title}`}
          >
            <button
              className="absolute top-5 right-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              onClick={close}
              aria-label="Tutup galeri"
            >
              <X size={20} />
            </button>
            <button
              className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:left-8"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft size={22} />
            </button>
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="relative h-[75vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={images[index].url}
                alt={images[index].caption?.id || `${title} — foto ${index + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </motion.div>
            <button
              className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 md:right-8"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Foto berikutnya"
            >
              <ChevronRight size={22} />
            </button>
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white">
              {index + 1} / {images.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
