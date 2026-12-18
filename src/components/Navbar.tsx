import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { NAV_LINKS, PRIMARY_CTA } from '../content/homepage';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hiddenByDeck, setHiddenByDeck] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDeckNav = (e: Event) => {
      const detail = (e as CustomEvent<{ hidden: boolean }>).detail;
      setHiddenByDeck(Boolean(detail?.hidden));
    };
    window.addEventListener('vancel:deck-nav', onDeckNav);
    return () => window.removeEventListener('vancel:deck-nav', onDeckNav);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-expo ${
        hiddenByDeck && !mobileOpen
          ? '-translate-y-full opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100'
      } ${
        scrolled
          ? 'bg-[#06070A]/85 backdrop-blur-md border-b border-white/[0.08] py-3.5'
          : 'bg-transparent border-b border-transparent py-5'
      }`}
    >
      <div className="max-w-site mx-auto px-6 md:px-10 flex items-center justify-between gap-6">
        {/* Brand mark */}
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 text-[#F3F4F6] font-display font-semibold tracking-[-0.03em] text-xl"
          aria-label="Vancel Home"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#0C0E14] transition-colors group-hover:border-cobalt-light/60">
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="text-cobalt-light"
            >
              <path
                d="M2.5 3.5L8 13L13.5 3.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
              />
              <circle cx="8" cy="5" r="1.4" fill="#F3F4F6" />
            </svg>
          </span>
          <span>Vancel</span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="relative text-sm font-medium text-[#A1A8B8] hover:text-[#F3F4F6] transition-colors py-1 after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-cobalt-light after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Primary CTA + Mobile toggle */}
        <div className="flex items-center gap-3">
          <a
            href="#cta"
            className="hidden sm:inline-flex items-center gap-2 rounded-md bg-cobalt px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-cobalt-light focus-visible:ring-2 focus-visible:ring-cobalt-soft"
          >
            <span>{PRIMARY_CTA}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-md border border-white/15 bg-[#0C0E14] p-2.5 text-[#F3F4F6] hover:border-white/30 transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-x-0 top-[68px] bottom-0 bg-[#06070A]/98 backdrop-blur-xl border-t border-white/[0.08] transition-all duration-300 ease-expo ${
          mobileOpen ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none -translate-y-2'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col justify-between h-full px-6 py-8 overflow-y-auto"
        >
          <div className="flex flex-col divide-y divide-white/[0.08]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-4 text-lg font-display font-medium text-[#F3F4F6] hover:text-cobalt-light transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 text-[#788194]" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="pt-8">
            <a
              href="#cta"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-cobalt px-5 py-3.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
            >
              <span>{PRIMARY_CTA}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

