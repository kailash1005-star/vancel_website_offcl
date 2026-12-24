/**
 * Tiny client-side router: in-site links swap pages without a reload (see Root.tsx).
 * Hash targets on the homepage are resolved after the page mounts.
 */

/** Set when the next homepage mount should land on the hero, skipping the intro. */
let pendingHome = false;
export const requestHomeLanding = () => {
  pendingHome = true;
};
/** Read-and-clear, for AwakeningIntro. Also honours a direct visit to /#home or to a
 *  homepage section such as /#team (those skip the intro too). */
export const takeHomeLanding = () => {
  const h = window.location.hash;
  const wanted = pendingHome || (h.length > 1 && h !== '#top');
  pendingHome = false;
  return wanted;
};

/** Old addresses that now live elsewhere (the server redirects these too, see vercel.json). */
const MOVED_ROUTES: Record<string, string> = { '/platform': '/services' };
/** Pages that exist in the code but are not shown yet: they open the homepage instead. */
const HIDDEN_ROUTES = ['/portfolio', '/privacy'];

export const normalizePath = (p: string) => {
  const path = p.replace(/\/+$/, '') || '/';
  if (HIDDEN_ROUTES.includes(path)) return '/';
  return MOVED_ROUTES[path] ?? path;
};

/** Is this anchor a same-site page link the router should handle? */
export function routableUrl(a: HTMLAnchorElement, e?: MouseEvent): URL | null {
  if (e && (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return null;
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download')) return null;
  const raw = a.getAttribute('href');
  if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:')) return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  // Same page with only a hash: leave it to the page (in-page anchors, Home on the homepage).
  if (normalizePath(url.pathname) === normalizePath(window.location.pathname)) return null;
  return url;
}
