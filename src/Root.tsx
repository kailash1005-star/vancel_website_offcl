import { Suspense, lazy, useEffect, useRef, useState, type ComponentType } from 'react';
import App from './App.tsx';
import { warmTeamCards } from './components/TeamSection';
import { CookieBanner } from './components/CookieBanner';
import { normalizePath, requestHomeLanding, routableUrl } from './lib/router';
import { applySeo } from './lib/seo';

// Each extra page is its own chunk, so the homepage bundle is unchanged. Links are handled
// client-side (no reload), and a page's chunk is fetched as soon as its link is hovered.
const LOADERS: Record<string, () => Promise<{ default: ComponentType }>> = {
  // The Services page (its code still lives in src/platform; the old /platform address redirects here).
  '/services': () => import('./platform/PlatformPage.tsx').then((m) => ({ default: m.PlatformPage })),
  '/research': () => import('./research/ResearchPage.tsx').then((m) => ({ default: m.ResearchPage })),
  '/team': () => import('./team/TeamPage.tsx').then((m) => ({ default: m.TeamPage })),
  // Portfolio is hidden for now (see HIDDEN_ROUTES in lib/router.ts). Restore this line to bring it back.
  // '/portfolio': () => import('./portfolio/PortfolioPage.tsx').then((m) => ({ default: m.PortfolioPage })),
  '/contact': () => import('./contact/ContactPage.tsx').then((m) => ({ default: m.ContactPage })),
  // Privacy Policy is hidden until the company details are filled in (src/content/privacy.ts).
  // Restore this line, remove '/privacy' from HIDDEN_ROUTES and restore the two links to publish it.
  // '/privacy': () => import('./privacy/PrivacyPage.tsx').then((m) => ({ default: m.PrivacyPage })),
};
const PAGES = Object.fromEntries(Object.entries(LOADERS).map(([k, load]) => [k, lazy(load)]));
const prefetched = new Set<string>();
const prefetch = (path: string) => {
  if (!LOADERS[path] || prefetched.has(path)) return;
  prefetched.add(path);
  LOADERS[path]().catch(() => prefetched.delete(path));
};

/** After landing on the homepage with a hash (e.g. /#cta), scroll to that section. */
function scrollToHash(hash: string) {
  if (!hash || hash === '#home') return;
  window.setTimeout(() => {
    const el = document.querySelector(hash);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const detail = { top, immediate: true, handled: false };
    window.dispatchEvent(new CustomEvent('vancel:scroll-to', { detail }));
    if (!detail.handled) window.scrollTo(0, top);
  }, 350);
}

/** Pages switch without a reload, so tell Google Tag Manager about each new page view. */
function trackPageView() {
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({
    event: 'virtual_page_view',
    page_path: window.location.pathname + window.location.search + window.location.hash,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function Root() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  // An old or hidden address (/platform, /portfolio) opened in the app: show the right one in the bar.
  useEffect(() => {
    const raw = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path !== raw) {
      window.history.replaceState(null, '', path + window.location.hash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const go = (url: URL) => {
      const next = normalizePath(url.pathname);
      window.history.pushState({}, '', next + url.hash);
      if (next === '/' && url.hash === '#home') requestHomeLanding();
      window.scrollTo(0, 0);
      setPath(next);
      if (next === '/') scrollToHash(url.hash);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a) return;
      const url = routableUrl(a, e);
      if (!url) return;
      e.preventDefault();
      go(url);
    };
    const onHover = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a) return;
      const url = routableUrl(a);
      if (url) prefetch(normalizePath(url.pathname));
      // About to jump to the homepage team: get the ID cards ready now.
      if (url?.hash === '#team') warmTeamCards();
    };
    const onPop = () => {
      window.scrollTo(0, 0);
      setPath(normalizePath(window.location.pathname));
    };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', onHover, { passive: true });
    document.addEventListener('focusin', onHover);
    window.addEventListener('popstate', onPop);
    // Warm the other pages once the current one is idle.
    const idle = window.setTimeout(() => {
      Object.keys(LOADERS).forEach(prefetch);
      // On the other pages, draw the team ID cards in idle time so "Team" opens them ready to use.
      // (The homepage prepares them itself, after the intro, so they never compete with it.)
      if (window.location.pathname !== '/') warmTeamCards();
    }, 4000);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', onHover);
      document.removeEventListener('focusin', onHover);
      window.removeEventListener('popstate', onPop);
      window.clearTimeout(idle);
    };
  }, []);

  // Skip the first render: GTM records the initial page load itself. Wait a beat so the new
  // page has set its document.title.
  const firstView = useRef(true);
  useEffect(() => {
    applySeo(path);
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    const t = window.setTimeout(trackPageView, 300);
    return () => window.clearTimeout(t);
  }, [path]);

  const Page = PAGES[path];
  return (
    <>
      <div key={path} className="route-in">
        {Page ? (
          <Suspense fallback={<div className="min-h-screen bg-[#05070B]" />}>
            <Page />
          </Suspense>
        ) : (
          <App />
        )}
      </div>
      {/* Outside the page so it stays put across page switches */}
      <CookieBanner />
    </>
  );
}
