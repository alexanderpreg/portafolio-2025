import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export', // Esto genera la carpeta 'out' con tu HTML

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'freepik.es',
      },
      {
        protocol: 'https',
        hostname: 'stimpulsacdnprod.blob.core.windows.net',
      },
    ],
    unoptimized: true,
  },
};

export default nextConfig;
