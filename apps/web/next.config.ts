import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Media Destinesia dilayani langsung dari MinIO (read-only publik)
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '9000', pathname: '/destinesia/**' },
      { protocol: 'http', hostname: 'minio', port: '9000', pathname: '/destinesia/**' },
    ],
  },
};

export default nextConfig;
