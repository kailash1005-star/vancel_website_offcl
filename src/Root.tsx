import { Suspense, lazy } from 'react';
import App from './App.tsx';

// Tiny path switch instead of a router. Each extra page loads as its own
// chunk so the homepage bundle is unchanged.
const PlatformPage = lazy(() =>
  import('./platform/PlatformPage.tsx').then((m) => ({ default: m.PlatformPage })),
);
const ResearchPage = lazy(() =>
  import('./research/ResearchPage.tsx').then((m) => ({ default: m.ResearchPage })),
);

const TeamPage = lazy(() =>
  import('./team/TeamPage.tsx').then((m) => ({ default: m.TeamPage })),
);

const PAGES: Record<string, typeof PlatformPage> = {
  '/platform': PlatformPage,
  '/research': ResearchPage,
  '/team': TeamPage,
};

export function Root() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const Page = PAGES[path];
  if (Page) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F6F6F3]" />}>
        <Page />
      </Suspense>
    );
  }
  return <App />;
}
