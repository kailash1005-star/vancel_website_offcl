import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { openCookieSettings } from '@/lib/consent';
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from '@/content/privacy';

/* /privacy: what the site collects, cookies, and visitors' rights. */
export function PrivacyPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#05070B] text-white">
      <Navbar variant="page" />
      <main className="mx-auto max-w-[760px] px-6 pb-24 pt-36 md:pt-44">
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
          Privacy Policy
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">
          What this website collects, why, and the choices you have. Written in plain language.
        </p>

        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.heading} className="mt-12">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">{section.heading}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-4 text-base leading-[1.75] text-slate-300">
                {text}
              </p>
            ))}
            {section.points && (
              <ul className="mt-4 space-y-3">
                {section.points.map((text) => (
                  <li key={text} className="flex gap-3 text-base leading-[1.75] text-slate-300">
                    <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={openCookieSettings}
            className="inline-flex h-11 items-center rounded-full border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold transition-colors hover:border-white/35 hover:bg-white/[0.12]"
          >
            Change cookie settings
          </button>
          <p className="text-sm text-slate-400">Last updated {PRIVACY_UPDATED}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
