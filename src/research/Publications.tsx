import { useEffect, useRef } from 'react';
import { ArrowUpRight, FileDown } from 'lucide-react';
import { PUBLICATIONS, isPlaceholder } from '@/content/research';

/*
 * Publications, built from a list so a new paper is one new entry. Cards rise
 * into place as they enter the screen (normal scrolling, not pinned).
 */
export function Publications() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const cards = Array.from(ref.current?.querySelectorAll<HTMLElement>('[data-card]') ?? []);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -12% 0px' }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="publications" aria-labelledby="rs-pubs" className="mx-auto max-w-[1120px] px-6 pb-10 pt-36">
      <p className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cobalt">
        <span className="h-px w-6 bg-cobalt/60" aria-hidden="true" />
        Research
      </p>
      <h2 id="rs-pubs" className="text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
        Publications
      </h2>
      <ul className="mt-12 grid gap-5">
        {PUBLICATIONS.map((pub, i) => {
          const missing = isPlaceholder(pub.link);
          return (
            <li key={pub.title} data-card className="rs-card grid gap-6 rounded-3xl border border-black/[0.08] bg-white p-7 shadow-[0_30px_60px_-50px_rgba(9,11,16,0.5)] md:grid-cols-[1fr_auto] md:p-9" style={{ transitionDelay: `${i * 90}ms` }}>
              <div>
                <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink/40">
                  {pub.year} · {pub.authors}
                </p>
                <h3 className="mt-3 max-w-[720px] text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug tracking-[-0.02em]">{pub.title}</h3>
                <p className="mt-3 max-w-[680px] text-[16px] leading-relaxed text-ink/55">{pub.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {pub.tags.map((t) => (
                    <span key={t} className="rounded-full border border-black/[0.1] px-3 py-1 text-[13px] text-ink/65">{t}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-start gap-3 md:items-end md:justify-end">
                <a
                  href={missing ? undefined : pub.link}
                  aria-disabled={missing || undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-medium ${missing ? 'cursor-not-allowed bg-ink/80 text-white/80' : 'bg-ink text-white hover:bg-cobalt'}`}
                >
                  Read the paper <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {missing && <span className="font-mono text-[11.5px] text-ink/45">{pub.link}</span>}
                {pub.pdf && (
                  <a href={pub.pdf} className="inline-flex items-center gap-1.5 text-[14px] text-ink/65 hover:text-cobalt">
                    <FileDown className="h-4 w-4" aria-hidden="true" /> PDF
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
