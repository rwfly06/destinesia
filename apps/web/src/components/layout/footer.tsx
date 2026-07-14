import Link from 'next/link';
import { Compass, Globe, Mail, MapPin, Send, Share2 } from 'lucide-react';

const EXPLORE_LINKS = [
  { href: '/destinasi', label: 'Semua Destinasi' },
  { href: '/provinsi', label: 'Jelajah Provinsi' },
  { href: '/kategori', label: 'Kategori Wisata' },
  { href: '/artikel', label: 'Artikel & Tips' },
];

const CATEGORY_LINKS = [
  { href: '/kategori/pantai', label: 'Pantai' },
  { href: '/kategori/gunung', label: 'Gunung' },
  { href: '/kategori/air-terjun', label: 'Air Terjun' },
  { href: '/kategori/taman-nasional', label: 'Taman Nasional' },
  { href: '/kategori/hidden-gem', label: 'Hidden Gem' },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white">
              <Compass size={20} />
            </span>
            <span className="text-lg font-extrabold text-white">
              Destin<span className="text-sunset-400">esia</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Discover Every Destination Across Indonesia. Portal informasi wisata terlengkap —
            jelajahi keindahan 38 provinsi Nusantara.
          </p>
          <div className="mt-5 flex gap-3">
            {[Globe, Share2, Send, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-slate-400 transition-colors hover:bg-brand-600 hover:text-white"
                aria-label="Media sosial Destinesia"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-widest text-white uppercase">Eksplorasi</h3>
          <ul className="space-y-2.5 text-sm">
            {EXPLORE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-slate-400 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-widest text-white uppercase">Kategori Populer</h3>
          <ul className="space-y-2.5 text-sm">
            {CATEGORY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-slate-400 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-widest text-white uppercase">Kontak</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
              Indonesia, dari Sabang sampai Merauke
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="shrink-0 text-brand-400" />
              hello@destinesia.id
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 md:px-6">
          <p>© {new Date().getFullYear()} Destinesia. Discover Every Destination Across Indonesia.</p>
          <p>
            Dibuat dengan ❤ untuk pariwisata Indonesia ·{' '}
            <Link href="/admin/login" className="hover:text-slate-300">
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
