import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Landmark, MapPin } from 'lucide-react';
import { getProvinces } from '@/services/public';
import type { Province } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jelajahi 38 Provinsi Indonesia',
  description:
    'Telusuri destinasi wisata berdasarkan provinsi — dari Aceh hingga Papua, setiap provinsi punya pesonanya sendiri.',
};

const ISLAND_LABELS: Record<string, string> = {
  sumatera: 'Sumatera',
  jawa: 'Jawa',
  'bali-nusa-tenggara': 'Bali & Nusa Tenggara',
  kalimantan: 'Kalimantan',
  sulawesi: 'Sulawesi',
  maluku: 'Maluku',
  papua: 'Papua',
};

const ISLAND_ORDER = ['sumatera', 'jawa', 'bali-nusa-tenggara', 'kalimantan', 'sulawesi', 'maluku', 'papua'];

export default async function ProvincesPage() {
  const provinces = await getProvinces().catch(() => []);
  const byIsland = new Map<string, Province[]>();
  for (const p of provinces) {
    if (!byIsland.has(p.island)) byIsland.set(p.island, []);
    byIsland.get(p.island)!.push(p);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 md:px-6">
      <div className="mb-10 text-center">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">Jelajah Nusantara</p>
        <h1 className="text-balance mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          38 Provinsi, Sejuta Pesona
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-500">
          Pilih provinsi untuk melihat seluruh destinasi wisatanya — dari Sabang sampai Merauke.
        </p>
      </div>

      {ISLAND_ORDER.filter((i) => byIsland.has(i)).map((island) => (
        <section key={island} className="mb-12">
          <h2 className="mb-5 flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <Landmark size={20} className="text-brand-600" />
            {ISLAND_LABELS[island] ?? island}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {byIsland.get(island)!.map((p) => (
              <Link
                key={p.slug}
                href={`/provinsi/${p.slug}`}
                className="group relative block h-44 overflow-hidden rounded-2xl shadow-sm transition-shadow hover:shadow-xl"
              >
                {p.image && (
                  <Image
                    src={p.image}
                    alt={p.name.id}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="text-lg font-extrabold text-white">{p.name.id}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-white/75">
                    <MapPin size={12} />
                    {p.placeCount} destinasi · ibu kota {p.capital}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
