import { NAV_LINKS } from '../content/homepage';
import { jumpToSection, navHref } from '../lib/nav';
import { openCookieSettings } from '../lib/consent';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.1] bg-[#0F172A] py-14 md:py-18">
      <div className="max-w-site mx-auto px-6 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <span className="font-display font-semibold tracking-[-0.03em] text-xl text-white">
            Vancel
          </span>
          <p className="mt-2 text-sm text-slate-300">
            Private, safe AI for regulated enterprises.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          {NAV_LINKS.filter((item) => item.href).map((item) => (
            <a
              key={item.label}
              href={navHref(item.href)}
              onClick={(e) => {
                // On the homepage, Home lands on the hero (skipping the intro), like the navbar,
                // and section links (Team) jump straight to their section.
                if (!item.href.startsWith('#') || window.location.pathname !== '/') return;
                if (item.href !== '#home') {
                  if (jumpToSection(item.href)) e.preventDefault();
                  return;
                }
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('vancel:go-home', { detail: { handled: false } }));
              }}
              className="text-sm text-slate-300 hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
          {/* Privacy Policy link: restore once /privacy is published (see HIDDEN_ROUTES in lib/router.ts).
          <a href="/privacy" className="text-sm text-slate-300 hover:text-white transition-colors">
            Privacy Policy
          </a> */}
          <button
            type="button"
            onClick={openCookieSettings}
            className="text-sm text-slate-300 hover:text-white transition-colors"
          >
            Cookie settings
          </button>
        </nav>
      </div>
    </footer>
  );
}

