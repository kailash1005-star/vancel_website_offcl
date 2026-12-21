import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FEATURED, isPlaceholder } from '@/content/research';
import { Stage } from '@/platform/Stage';
import { $, $$, ease, eo, isPortrait, lerp, makeFit, seg, useScene } from '@/platform/engine';

/*
 * The featured paper: its cover rises like a document pulled from a folder,
 * the pages behind it fan out, and the details arrive one by one beside it.
 * Unfilled fields stay as the [bracketed] placeholders from SourceofTruth.md.
 */

const COVER = { x: 110, y: 60, w: 430, h: 580 };

export function PaperChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const cover = $('[data-cover]', el);
    const pages = $$('[data-page]', el);
    const lines = $$('[data-tline]', el);
    const items = $$('[data-item]', el);

    return {
      layout: () => fit.measure(),
      render(p) {
        if (isPortrait()) {
          // The cover first, then pan across to its details.
          const u = ease(seg(p, 0.3, 0.42));
          fit.place(1, lerp(325, 900, u), lerp(500, 560, u));
        } else fit.place(1);
        const up = ease(seg(p, 0.02, 0.3));
        cover.style.transform = `translateY(${lerp(320, 0, up)}px) rotate(${lerp(7, -1.5, up)}deg)`;
        cover.style.opacity = String(seg(p, 0.02, 0.1));
        lines.forEach((l, i) => {
          const v = eo(seg(p, 0.18 + i * 0.03, 0.28 + i * 0.03));
          l.style.transform = `translateY(${(1 - v) * 105}%)`;
        });
        const fan = ease(seg(p, 0.28, 0.46));
        pages.forEach((pg, i) => {
          const n = i + 1;
          pg.style.transform = `translateY(${lerp(320, 0, up)}px) translateX(${fan * n * 26}px) rotate(${lerp(7, -1.5, up) + fan * n * 3.2}deg)`;
          pg.style.opacity = String(seg(p, 0.04, 0.12));
        });
        items.forEach((it, i) => {
          const v = eo(seg(p, 0.34 + i * 0.07, 0.44 + i * 0.07));
          it.style.opacity = String(v);
          it.style.transform = `translateY(${(1 - v) * 22}px)`;
        });
      },
    };
  });

  const linkMissing = isPlaceholder(FEATURED.link);
  // Title set on the cover in balanced lines.
  const titleLines = ['Causal explainability', 'in ML-driven investment', 'decisions by German banks', 'in the financial industry'];

  return (
    <Stage ref={ref} id="featured" label={FEATURED.label} len="340vh" w={1200} h={700}>
      {/* Pages behind the cover */}
      {[3, 2, 1].map((n) => (
        <div key={n} data-page className="absolute rounded-[6px] border border-black/[0.08] bg-[#fbfbf9] shadow-[0_20px_40px_-30px_rgba(9,11,16,0.5)]" style={{ left: COVER.x, top: COVER.y, width: COVER.w, height: COVER.h, transformOrigin: '30% 100%', opacity: 0 }}>
          <div className="space-y-2.5 p-10 pt-16">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="block h-[5px] rounded bg-ink/[0.07]" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
            ))}
          </div>
        </div>
      ))}

      {/* Cover */}
      <article data-cover className="absolute flex flex-col rounded-[6px] bg-white p-10 shadow-[0_50px_90px_-40px_rgba(9,11,16,0.55),0_0_0_1px_rgba(9,11,16,0.06)] will-change-transform" style={{ left: COVER.x, top: COVER.y, width: COVER.w, height: COVER.h, transformOrigin: '30% 100%', opacity: 0 }}>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cobalt">{FEATURED.label}</p>
        <h3 className="mt-8 text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
          {titleLines.map((t) => (
            <span key={t} className="block overflow-hidden pb-[2px]">
              <span data-tline className="block will-change-transform" style={{ transform: 'translateY(105%)' }}>{t}</span>
            </span>
          ))}
        </h3>
        <p className="mt-6 text-[14px] text-ink/60">{FEATURED.author}</p>
        <div className="mt-auto space-y-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="block h-[5px] rounded bg-ink/[0.07]" style={{ width: `${62 + ((i * 41) % 34)}%` }} />
          ))}
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-black/[0.07] pt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink/40">
          <span>Vancel</span>
          <span>{FEATURED.meta}</span>
        </div>
      </article>

      {/* Details */}
      <div className="absolute left-[650px] top-[60px] w-[500px]">
        <p data-item className="font-mono text-[12px] uppercase tracking-[0.2em] text-cobalt" style={{ opacity: 0 }}>
          {FEATURED.label}
        </p>
        <h2 data-item className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.03em]" style={{ opacity: 0 }}>
          {FEATURED.title}
        </h2>
        <p data-item className="mt-4 text-[16px] text-ink/65" style={{ opacity: 0 }}>
          {FEATURED.author}
          <span className="mt-1 block font-mono text-[12px] uppercase tracking-[0.14em] text-ink/40">{FEATURED.meta}</span>
        </p>
        <div data-item className="mt-4 flex flex-wrap gap-2" style={{ opacity: 0 }}>
          {FEATURED.tags.map((t) => (
            <span key={t} className="rounded-full border border-black/[0.1] bg-white px-3 py-1 text-[13px] text-ink/70">{t}</span>
          ))}
        </div>
        <dl data-item className="mt-6 space-y-4 border-t border-black/[0.08] pt-5 text-[15.5px]" style={{ opacity: 0 }}>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">{FEATURED.summaryLabel}</dt>
            <dd className="mt-1 text-ink/55">{FEATURED.summary}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">{FEATURED.whyLabel}</dt>
            <dd className="mt-1 text-ink/55">{FEATURED.why}</dd>
          </div>
        </dl>
        <div data-item className="mt-7 flex items-center gap-4" style={{ opacity: 0 }}>
          <a
            href={linkMissing ? undefined : FEATURED.link}
            aria-disabled={linkMissing || undefined}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium ${linkMissing ? 'cursor-not-allowed bg-ink/80 text-white/80' : 'bg-ink text-white hover:bg-cobalt'}`}
          >
            {FEATURED.button}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          {linkMissing && <span className="font-mono text-[12px] text-ink/45">{FEATURED.link}</span>}
        </div>
      </div>
    </Stage>
  );
}
