import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Next.js blocks dev-only endpoints (including the HMR websocket at
  // /_next/hmr) when the browser's Origin hostname is not `localhost`.
  // Accessing the dev server over the LAN drops the socket with no HTTP
  // response, which the browser reports as ERR_INVALID_HTTP_RESPONSE.
  // Entries are hostnames only: no scheme, no port.
  allowedDevOrigins: ['192.168.3.158', '192.168.3.*'],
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
