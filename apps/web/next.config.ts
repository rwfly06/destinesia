import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Gambar dimuat langsung oleh browser dari CDN sumber (Wikimedia/Flickr/MinIO).
    // Proxy optimizer Next dimatikan agar tidak jadi titik rate-limit tunggal.
    unoptimized: true,
    remotePatterns: [
      // Media Destinesia dilayani langsung dari MinIO (read-only publik)
      { protocol: 'http', hostname: 'localhost', port: '9000', pathname: '/destinesia/**' },
      { protocol: 'http', hostname: 'minio', port: '9000', pathname: '/destinesia/**' },
      // Gambar dummy dataset (picsum) & foto asli destinasi (Wikimedia/Flickr)
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'fastly.picsum.photos' },
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'loremflickr.com' },
    ],
  },
};

export default nextConfig;
