import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/index.css';

export const metadata: Metadata = {
  title: 'complaint-management-ui',
  icons: { icon: '/v-marc-logo.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
