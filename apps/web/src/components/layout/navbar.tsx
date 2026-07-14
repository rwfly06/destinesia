'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Compass, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/destinasi', label: 'Destinasi' },
  { href: '/provinsi', label: 'Provinsi' },
  { href: '/kategori', label: 'Kategori' },
  { href: '/artikel', label: 'Artikel' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const solid = scrolled || !isHome || open;

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/destinasi?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        solid ? 'bg-white/90 shadow-sm backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Destinesia — Beranda">
          <span
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white shadow-md'
            )}
          >
            <Compass size={20} />
          </span>
          <span
            className={cn(
              'text-lg font-extrabold tracking-tight',
              solid ? 'text-slate-900' : 'text-white'
            )}
          >
            Destin<span className="text-sunset-500">esia</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
                  solid
                    ? active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    : active
                      ? 'bg-white/20 text-white'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <form onSubmit={submitSearch} className="relative">
            <Search
              size={15}
              className={cn(
                'pointer-events-none absolute top-1/2 left-3 -translate-y-1/2',
                solid ? 'text-slate-400' : 'text-white/70'
              )}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari destinasi..."
              className={cn(
                'h-9 w-44 rounded-full border pl-9 pr-3 text-sm transition-all focus:w-56 focus:outline-none xl:w-52',
                solid
                  ? 'border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:border-brand-400'
                  : 'border-white/30 bg-white/15 text-white placeholder:text-white/60 backdrop-blur-sm focus:bg-white/25'
              )}
            />
          </form>
          <Link
            href="/destinasi"
            className="rounded-full bg-sunset-500 px-5 py-2 text-sm font-bold text-white shadow-md transition-all hover:bg-sunset-600 hover:shadow-lg"
          >
            Jelajahi
          </Link>
        </div>

        {/* Hamburger */}
        <button
          className={cn(
            'rounded-lg p-2 lg:hidden',
            solid ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'
          )}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-100 bg-white lg:hidden"
          >
            <nav className="space-y-1 px-4 py-4">
              <form onSubmit={submitSearch} className="relative mb-3">
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari destinasi..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-brand-400 focus:outline-none"
                />
              </form>
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-semibold',
                      active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/destinasi"
                className="mt-2 block rounded-xl bg-sunset-500 px-4 py-2.5 text-center text-sm font-bold text-white"
              >
                Jelajahi Sekarang
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
