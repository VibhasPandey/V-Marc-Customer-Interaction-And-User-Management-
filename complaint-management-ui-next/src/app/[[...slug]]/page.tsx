'use client';

import dynamic from 'next/dynamic';

// The app reads window.location during render, so mount it on the client exactly
// like the Vite entry did.
const App = dynamic(() => import('@/App'), { ssr: false, loading: () => null });

export default function Page() {
  return <App />;
}
