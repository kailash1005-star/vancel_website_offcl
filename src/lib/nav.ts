/** Hash links point at homepage sections; from another page, go home first. */
export function navHref(href: string) {
  if (!href.startsWith('#') || typeof window === 'undefined') return href;
  return window.location.pathname === '/' ? href : `/${href}`;
}
