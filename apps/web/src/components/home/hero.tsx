'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MapPin, Search, Sparkles } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: 0.12 * i, ease: [0.21, 0.65, 0.35, 1] as const },
  }),
};

const POPULAR_SEARCHES = ['Danau Toba', 'Raja Ampat', 'Bromo', 'Borobudur', 'Labuan Bajo'];

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(query.trim() ? `/destinasi?q=${encodeURIComponent(query.trim())}` : '/destinasi');
  }

  return (
    <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden">
      {/* Background — Gunung Bromo saat matahari terbit (Wikimedia Commons) */}
      <Image
        src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Mount_Bromo_at_sunrise%2C_showing_its_volcanoes_and_Mount_Semeru_%28background%29.jpg/1920px-Mount_Bromo_at_sunrise%2C_showing_its_volcanoes_and_Mount_Semeru_%28background%29.jpg"
        alt="Gunung Bromo saat matahari terbit, Jawa Timur"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/45 to-slate-950/75" />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-20 pb-16 text-center text-white">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold backdrop-blur-md">
            <Sparkles size={15} className="text-sunset-400" />
            Jelajahi 200+ destinasi di 38 provinsi
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={1}
          className="text-balance mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl"
        >
          Temukan Keindahan{' '}
          <span className="bg-gradient-to-r from-brand-300 via-jungle-300 to-sunset-300 bg-clip-text text-transparent">
            Nusantara
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={2}
          className="mx-auto mt-5 max-w-2xl text-base text-white/85 md:text-lg"
        >
          Dari pantai tropis hingga puncak gunung berkabut — nikmati keindahan alam Indonesia
          dari Sabang sampai Merauke, lengkap dengan foto, rating, dan rute menuju lokasinya.
        </motion.p>

        <motion.form
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={3}
          onSubmit={submit}
          className="mx-auto mt-9 flex max-w-xl items-center gap-2 rounded-2xl border border-white/20 bg-white/95 p-2 shadow-2xl backdrop-blur-md"
        >
          <MapPin size={20} className="ml-3 shrink-0 text-brand-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mau liburan ke mana? Coba 'Danau Toba'..."
            className="h-11 w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none md:text-base"
            aria-label="Cari destinasi"
          />
          <button
            type="submit"
            className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
          >
            <Search size={16} />
            <span className="hidden sm:inline">Cari</span>
          </button>
        </motion.form>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={4}
          className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm"
        >
          <span className="text-white/60">Populer:</span>
          {POPULAR_SEARCHES.map((s) => (
            <Link
              key={s}
              href={`/destinasi?q=${encodeURIComponent(s)}`}
              className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm transition-colors hover:bg-white/25"
            >
              {s}
            </Link>
          ))}
        </motion.div>
      </div>

      {/* Gelombang bawah */}
      <svg
        className="absolute bottom-0 left-0 w-full text-white"
        viewBox="0 0 1440 70"
        fill="currentColor"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0,32 C240,70 480,70 720,45 C960,20 1200,20 1440,45 L1440,70 L0,70 Z" />
      </svg>
    </section>
  );
}
