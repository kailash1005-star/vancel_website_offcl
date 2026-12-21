import { Suspense, lazy } from 'react';
import App from './App.tsx';

// Tiny path switch instead of a router: the site has one extra page. The
// platform page loads as its own chunk so the homepage bundle is unchanged.
const PlatformPage = lazy(() =>
  import('./platform/PlatformPage.tsx').then((m) => ({ default: m.PlatformPage })),
);

export function Root() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/platform') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F6F6F3]" />}>
        <PlatformPage />
      </Suspense>
    );
  }
  return <App />;
}
