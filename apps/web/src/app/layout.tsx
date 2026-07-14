import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Destinesia — Discover Every Destination Across Indonesia',
    template: '%s | Destinesia',
  },
  description:
    'Portal informasi wisata Indonesia terlengkap: jelajahi 200+ destinasi di 38 provinsi — pantai, gunung, budaya, sejarah, kuliner, hingga hidden gem.',
  keywords: ['wisata indonesia', 'destinasi wisata', 'pariwisata', 'travel indonesia', 'tempat wisata'],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Destinesia',
    title: 'Destinesia — Discover Every Destination Across Indonesia',
    description:
      'Nikmati keindahan alam Indonesia dari Sabang sampai Merauke: foto, rating, dan petunjuk arah menuju setiap destinasi.',
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Mount_Bromo_at_sunrise%2C_showing_its_volcanoes_and_Mount_Semeru_%28background%29.jpg/1200px-Mount_Bromo_at_sunrise%2C_showing_its_volcanoes_and_Mount_Semeru_%28background%29.jpg',
        width: 1200,
        height: 800,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Destinesia — Discover Every Destination Across Indonesia',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
