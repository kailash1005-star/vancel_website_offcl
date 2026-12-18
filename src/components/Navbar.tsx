import { useEffect, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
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
      }`}
    >
      <div
        className={`mx-auto transition-all duration-500 ease-expo ${
          scrolled
            ? 'max-w-[1320px] mt-2.5 mx-4 sm:mx-6 md:mx-auto rounded-2xl bg-[#F8FAFC]/95 backdrop-blur-md border border-slate-300/80 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.18)] px-5 md:px-7 py-2.5'
            : 'max-w-site px-6 md:px-10 py-5 bg-transparent border border-transparent'
        }`}
      >
        <div className="flex items-center justify-between gap-6">
          {/* Bold geometric brand mark + wordmark */}
          <a
            href="#top"
            className={`group inline-flex items-center gap-2.5 font-display font-bold tracking-[-0.04em] text-xl transition-colors ${
              scrolled ? 'text-[#0A0B0E]' : 'text-[#F8FAFC]'
            }`}
            aria-label="Vancel Home"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:scale-105"
            >
              <path
                d="M3 4L10.5 20H14L6.5 4H3Z"
                fill="currentColor"
              />
              <path
                d="M15.5 4L12.5 11L14.5 15L19.5 4H15.5Z"
                fill="#2563EB"
              />
              <circle cx="19" cy="18.5" r="2.2" fill="currentColor" />
            </svg>
            <span>Vancel</span>
          </a>

          {/* Centered minimal navigation links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.label}
                href={item.href}
                className={`relative text-[13.5px] tracking-[-0.01em] transition-colors py-1 ${
                  scrolled
                    ? idx === 0
                      ? 'font-semibold text-[#0A0B0E]'
                      : 'font-medium text-slate-500 hover:text-[#0A0B0E]'
                    : idx === 0
                      ? 'font-semibold text-white'
                      : 'font-medium text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Upscaled rounded-xl dark CTA button with animated arrow */}
          <div className="flex items-center gap-3">
            <a
              href="#cta"
              className={`group hidden sm:inline-flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-[13.5px] font-medium transition-all duration-300 ${
                scrolled
                  ? 'bg-[#0A0B0E] text-white hover:bg-cobalt shadow-sm'
                  : 'bg-cobalt text-white hover:bg-cobalt-light shadow-[0_8px_24px_-6px_rgba(37,99,235,0.5)]'
              }`}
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
              className={`lg:hidden inline-flex items-center justify-center rounded-xl border p-2.5 transition-colors ${
                scrolled
                  ? 'border-slate-300 bg-white text-[#0A0B0E] hover:border-slate-400'
                  : 'border-white/15 bg-[#0C0E14] text-[#F3F4F6] hover:border-white/30'
              }`}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-x-0 top-[76px] bottom-0 bg-[#06070A]/98 backdrop-blur-xl border-t border-white/[0.08] transition-all duration-300 ease-expo ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-2'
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
                <ArrowRight className="w-4 h-4 text-[#788194]" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="pt-8">
            <a
              href="#cta"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cobalt px-5 py-3.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
            >
              <span>{PRIMARY_CTA}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
