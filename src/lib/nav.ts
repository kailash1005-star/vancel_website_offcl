/**
 * Jump straight to a homepage section (e.g. "#team"), with no smooth scroll and no intro.
 * Passing the walkthrough in one jump makes the intro finish itself (see AwakeningIntro).
 */
export function jumpToSection(hash: string) {
  const el = hash.length > 1 ? document.querySelector(hash) : null;
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const detail = { top, immediate: true, handled: false };
  window.dispatchEvent(new CustomEvent('vancel:scroll-to', { detail }));
  if (!detail.handled) window.scrollTo(0, top);
  if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  return true;
}

/** Hash links point at homepage sections; from another page, go home first. */
export function navHref(href: string) {
  if (!href.startsWith('#') || typeof window === 'undefined') return href;
  return window.location.pathname === '/' ? href : `/${href}`;
}
