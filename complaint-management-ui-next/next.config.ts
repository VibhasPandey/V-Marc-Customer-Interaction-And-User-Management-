import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // The original Vite app imports PNGs as URL strings; keep that behaviour.
  // Turbopack ignores images.disableStaticImages, so set the module type directly.
  images: { disableStaticImages: true },
  turbopack: {
    rules: {
      '*.png': { type: 'asset' },
    },
  },
};

export default nextConfig;
