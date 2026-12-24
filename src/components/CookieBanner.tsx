import { useEffect, useId, useState } from 'react';
import { OPEN_COOKIE_SETTINGS, readConsent, saveConsent } from '../lib/consent';

/*
 * Cookie consent banner: a small, quiet card in the corner. The site has one optional cookie
 * type (analytics), so two equal buttons are all it needs: Decline and Allow. The choice is
 * remembered for 12 months (see lib/consent.ts); the footer's "Cookie settings" link reopens it.
 * It never blocks the page.
 */
export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // drives the slide-in
  const titleId = useId();
  const textId = useId();

  // First visit (or a new consent version): ask, a moment after the page has started drawing.
  useEffect(() => {
    if (readConsent()) return;
    const t = window.setTimeout(() => setOpen(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  // "Cookie settings" in the footer reopens it, so the visitor can change their choice.
  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const choose = (allowAnalytics: boolean) => {
    saveConsent(allowAnalytics);
    setShown(false);
    window.setTimeout(() => setOpen(false), 250);
  };

  if (!open) return null;

  const btn =
    'h-8 rounded-lg px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft';
  const secondary = `${btn} border border-white/15 bg-white/[0.05] text-white hover:border-white/30 hover:bg-white/[0.1]`;
  const primary = `${btn} bg-white text-[#0B1020] hover:bg-cobalt hover:text-white`;

  return (
    <section
      role="region"
      aria-labelledby={titleId}
      aria-describedby={textId}
      className={`fixed inset-x-3 bottom-3 z-[90] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[348px] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
    >
      <div className="rounded-xl border border-white/10 bg-[#0B1120]/90 p-4 text-white shadow-[0_16px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <h2 id={titleId} className="text-[13px] font-semibold text-white">
          Cookies
        </h2>
        <p id={textId} className="mt-1 text-[13px] leading-[1.55] text-slate-300">
          We&apos;d like to use analytics cookies to see how our site is used and make it better. They stay off unless
          you allow them.
          {/* Privacy Policy link: restore once /privacy is published (see HIDDEN_ROUTES in lib/router.ts). */}
        </p>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button type="button" onClick={() => choose(false)} className={secondary}>
            Decline
          </button>
          <button type="button" onClick={() => choose(true)} className={primary}>
            Allow
          </button>
        </div>
      </div>
    </section>
  );
}
