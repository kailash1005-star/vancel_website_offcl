import { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { NAV_LINKS, PRIMARY_CTA } from '../content/homepage';
import { jumpToSection, navHref } from '../lib/nav';

interface NavbarProps {
  /**
   * `deck` (homepage): hidden until the intro deck reveals it.
   * `page` (other pages): always shown, on its solid bar.
   */
  variant?: 'deck' | 'page';
}

/** "Home" on the homepage skips the intro and lands on the home section; other section links
 *  (e.g. "Team") jump straight to their section. From other pages the router handles them. */
function goHome(e: React.MouseEvent<HTMLAnchorElement>, href: string, isPage: boolean) {
  if (!href.startsWith('#') || isPage) return;
  if (href !== '#home') {
    if (jumpToSection(href)) e.preventDefault();
    return;
  }
  e.preventDefault();
  const detail = { handled: false };
  window.dispatchEvent(new CustomEvent('vancel:go-home', { detail }));
  if (!detail.handled) window.scrollTo({ top: 0 });
}

export function Navbar({ variant = 'deck' }: NavbarProps) {
  const isPage = variant === 'page';
  const path = typeof window === 'undefined' ? '/' : window.location.pathname.replace(/\/+$/, '') || '/';
  const [scrolledRaw, setScrolled] = useState(false);
  const scrolled = isPage || scrolledRaw;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // Hide while scrolling down, come back on the first scroll up.
  const [hiddenByScroll, setHiddenByScroll] = useState(false);
  const [hiddenByDeck, setHiddenByDeck] = useState(() => {
    if (typeof window === 'undefined' || isPage) return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return !reduced && window.scrollY < 10;
  });

  useEffect(() => {
    // Find the first opaque-ish background behind the bar and test whether it is light.
    const detectLight = () => {
      const header = headerRef.current;
      if (!header) return;
      const y = Math.min(header.getBoundingClientRect().bottom, 80) - 8;
      const stack = document.elementsFromPoint(window.innerWidth / 2, Math.max(y, 8));
      // Brightness (0-1) of the first solid colour in a CSS colour or gradient string.
      const solidLuma = (value: string) => {
        for (const c of value.match(/rgba?\([^)]+\)/g) ?? []) {
          const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number);
          if (a >= 0.6) return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        }
        return null;
      };
      for (const el of stack) {
        if (header.contains(el)) continue;
        // Homepage light sections while they are in their navy phase count as dark.
        if (el.closest('.light-zone:not(.zone-light)')) {
          setOverLight(false);
          return;
        }
        const cs = getComputedStyle(el);
        const luma = solidLuma(cs.backgroundColor) ?? solidLuma(cs.backgroundImage);
        if (luma === null) continue;
        setOverLight(luma > 0.55);
        return;
      }
      setOverLight(false);
    };
    let lastY = window.scrollY;
    let travel = 0; // distance scrolled in the current direction
    // A thumb wobbles a lot more than a mouse wheel ticks: on touch screens, wait for a longer,
    // deliberate swipe before hiding or showing the bar so it doesn't flicker while reading.
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const hideAfter = coarse ? 48 : 12;
    const showAfter = coarse ? 40 : 8;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      setScrolled(y > 36);
      detectLight();

      if (y < 80) {
        setHiddenByScroll(false);
        travel = 0;
        return;
      }
      // A big jump is a programmatic scroll (Home, Skip intro, anchors): don't hide for it.
      if (Math.abs(dy) > 600) return;
      // Reset the tally when direction flips, then act after a small, deliberate movement.
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel > hideAfter && y > graceUntil) setHiddenByScroll(true);
      else if (travel < -showAfter) setHiddenByScroll(false);
    };
    // When the homepage intro hands over to the hero, show the bar with the hero and keep it
    // there for a while before scroll-down hiding resumes.
    let graceUntil = 0;
    const onIntroDone = () => {
      travel = 0;
      graceUntil = window.scrollY + window.innerHeight * 0.8;
      setHiddenByScroll(false);
    };
    window.addEventListener('vancel:intro-done', onIntroDone);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('vancel:intro-done', onIntroDone);
    };
  }, []);

  useEffect(() => {
    if (isPage) return;
    const onDeckNav = (e: Event) => {
      const detail = (e as CustomEvent<{ hidden: boolean }>).detail;
      setHiddenByDeck(Boolean(detail?.hidden));
    };
    window.addEventListener('vancel:deck-nav', onDeckNav);
    return () => window.removeEventListener('vancel:deck-nav', onDeckNav);
  }, [isPage]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    const mq = window.matchMedia('(min-width: 1024px)');
    const onWide = () => mq.matches && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onWide);
    };
  }, [mobileOpen]);

  useEffect(() => {
    // Lock the page behind the open menu (html too, for mobile Safari).
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-expo ${
        (hiddenByDeck || hiddenByScroll) && !mobileOpen
          ? '-translate-y-[120%] opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100'
      }`}
    >
      <div
        className={`mx-auto transition-all duration-500 ease-expo ${
          scrolled || overLight || mobileOpen
            ? `max-w-[1340px] w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] mt-3 mx-auto rounded-2xl backdrop-blur-xl border border-white/10 px-5 md:px-8 py-2.5 ${
                // Solid over light backgrounds and on the light standalone pages.
                // Arbitrary opacity: Tailwind 3 has no /97 step.
                overLight || isPage || mobileOpen
                  ? 'bg-[#0B0F19]/[0.97] shadow-[0_16px_44px_-12px_rgba(15,23,42,0.55)]'
                  : 'bg-[#0B0F19]/90 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.65)]'
              }`
            : 'max-w-[1340px] px-6 md:px-10 py-4 bg-transparent border border-transparent'
        }`}
      >
        <div className="flex items-center justify-between gap-6">
          {/* Exact Vancel brand logo (inverted to crisp white on dark theme) */}
          <a
            href={isPage ? '/' : '#top'}
            className="group inline-flex items-center transition-opacity hover:opacity-85"
            aria-label="Vancel Home"
          >
            <img
              src="/assets/vancel-logo.png"
              alt="Vancel"
              className="h-8 md:h-9 w-auto object-contain brightness-0 invert opacity-95 transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </a>

          {/* Centered minimal navigation links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item, idx) =>
              item.href ? (
                <a
                  key={item.label}
                  href={navHref(item.href)}
                  onClick={(e) => goHome(e, item.href, isPage)}
                  aria-current={(isPage ? item.href === path : idx === 0) ? 'page' : undefined}
                  className={`relative text-[13.5px] tracking-[-0.01em] transition-colors py-1 ${
                    (isPage ? item.href === path : idx === 0)
                      ? 'font-semibold text-white'
                      : 'font-medium text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className="relative cursor-default py-1 text-[13.5px] font-medium tracking-[-0.01em] text-white/80"
                >
                  {item.label}
                </span>
              )
            )}
          </nav>

          {/* Upscaled rounded-xl high-contrast light CTA button on dark theme */}
          <div className="flex items-center gap-3">
            <a
              href={'/contact'}
              className="group hidden sm:inline-flex items-center gap-2.5 rounded-xl bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#05070B] transition-all duration-300 hover:bg-cobalt hover:text-white shadow-sm"
            >
              <span>{PRIMARY_CTA}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="touch-target relative lg:hidden inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-white hover:border-white/30 hover:bg-white/10 transition-colors"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

    </header>
      {/* Mobile drawer: outside the header, because the header's slide transform would
          otherwise trap this fixed panel inside the header's own (tiny) box. */}
      <div
        id="mobile-menu"
        data-lenis-prevent
        style={{ WebkitBackdropFilter: 'blur(24px) saturate(60%)', backdropFilter: 'blur(24px) saturate(60%)' }}
        className={`lg:hidden fixed inset-x-0 top-0 bottom-0 z-[49] pt-[88px] bg-[linear-gradient(180deg,rgba(6,7,10,0.9)_0%,rgba(6,7,10,0.85)_100%)] transition-all duration-300 ease-expo ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-2'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col justify-between h-full px-6 py-8 overflow-y-auto"
        >
          <div className="flex flex-col divide-y divide-white/[0.14] [text-shadow:0_1px_10px_rgba(0,0,0,0.55)]">
            {NAV_LINKS.filter((item) => item.href).map((item) => (
              <a
                key={item.label}
                href={navHref(item.href)}
                onClick={(e) => {
                  goHome(e, item.href, isPage);
                  setMobileOpen(false);
                }}
                className="py-4 text-lg font-display font-medium text-white hover:text-cobalt-light transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 text-white/70 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="pt-8">
            <a
              href={'/contact'}
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cobalt px-5 py-3.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
            >
              <span>{PRIMARY_CTA}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
