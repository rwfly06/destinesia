import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Destinesia — Discover Every Destination Across Indonesia',
    template: '%s | Destinesia',
  },
  description:
    'Portal informasi wisata Indonesia: jelajahi destinasi di 38 provinsi — alam, budaya, sejarah, kuliner, hingga hidden gem. Bilingual Indonesia & English.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
