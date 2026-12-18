import { NAV_LINKS } from '../content/homepage';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#06070A] py-12 md:py-16">
      <div className="max-w-site mx-auto px-6 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <span className="font-display font-semibold tracking-[-0.03em] text-lg text-[#F3F4F6]">
            Vancel
          </span>
          <p className="mt-2 text-xs text-[#788194]">
            Private, safe AI for regulated enterprises.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm text-[#A1A8B8] hover:text-[#F3F4F6] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

