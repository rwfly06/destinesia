'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass, FolderTree, Images, LayoutDashboard, Loader2, LogOut, Map as MapIcon,
  Menu, MountainSnow, Newspaper, X,
} from 'lucide-react';
import { authStore } from '@/lib/api';
import { getProfile, logout } from '@/services/admin';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

const MENU = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/destinasi', label: 'Destinasi', icon: MountainSnow },
  { href: '/admin/artikel', label: 'Artikel', icon: Newspaper },
  { href: '/admin/kategori', label: 'Kategori', icon: FolderTree },
  { href: '/admin/provinsi', label: 'Provinsi', icon: MapIcon },
  { href: '/admin/galeri', label: 'Galeri', icon: Images },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function verify() {
      if (!authStore.get()) {
        router.replace('/admin/login');
        return;
      }
      try {
        const profile = await getProfile();
        if (mounted) {
          setUser(profile);
          setChecking(false);
        }
      } catch {
        authStore.clear();
        router.replace('/admin/login');
      }
    }
    verify();
    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => setSidebarOpen(false), [pathname]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 size={32} className="animate-spin text-brand-600" />
          <p className="text-sm font-semibold">Memverifikasi sesi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-slate-300 transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white">
            <Compass size={20} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-white">
              Destin<span className="text-sunset-400">esia</span>
            </p>
            <p className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {MENU.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-md'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                )}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sunset-400 to-sunset-600 text-sm font-extrabold text-white">
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              router.replace('/admin/login');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup sidebar"
        />
      )}

      {/* Konten */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md md:px-8">
          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="hidden lg:block" />
          <Link href="/" target="_blank" className="text-xs font-bold text-brand-600 hover:underline">
            Lihat Website ↗
          </Link>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
