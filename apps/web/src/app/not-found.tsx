import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-white to-brand-50 px-4 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white shadow-xl">
        <Compass size={40} />
      </span>
      <h1 className="mt-8 text-6xl font-extrabold tracking-tight text-slate-900">404</h1>
      <h2 className="mt-2 text-xl font-bold text-slate-700">Tersesat di tengah petualangan?</h2>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Halaman yang kamu cari tidak ditemukan. Mungkin destinasinya sudah pindah, atau tautannya keliru.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
      >
        <Home size={16} />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
