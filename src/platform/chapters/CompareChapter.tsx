import { useRef, useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { Mark, MarkerText } from '@/components/kokonutui/marker-text';
import { COMPARE } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { $, $$, eo, makeFit, seg, useScene } from '../engine';

/*
 * The comparison table builds row by row, each Vancel cell checking in. Then
 * the three blockers are struck through one by one (Kokonut Marker Text, its
 * `show` driven by scroll) while the counter drops from 3 to 0.
 */

const STRIKE_AT = [0.6, 0.68, 0.76];
const CLOSE_AT = 0.86;

export function CompareChapter() {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState([false, false, false, false]);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const rows = $$('[data-crow]', el);
    const ticks = $$('[data-ctick]', el);
    const blockers = $$('[data-blocker]', el);
    const count = $('[data-count]', el);
    const closing = $('[data-closing]', el);
    let last = '';

    return {
      layout: () => fit.measure(),
      render(p0) {
        fit.place(fit.collapse(p0));
        const p = seg(p0, 0.08, 1);
        rows.forEach((r, i) => {
          const v = eo(seg(p, 0.02 + i * 0.07, 0.1 + i * 0.07));
          r.style.opacity = String(v);
          r.style.transform = `translateY(${(1 - v) * 18}px)`;
        });
        ticks.forEach((t, i) => t.classList.toggle('on', p > 0.08 + i * 0.07));
        blockers.forEach((b, i) => {
          const v = eo(seg(p, 0.48 + i * 0.03, 0.56 + i * 0.03));
          b.style.opacity = String(v);
          b.style.transform = `translateY(${(1 - v) * 18}px)`;
          b.classList.toggle('pf-cleared', p > STRIKE_AT[i] + 0.04);
        });
        const left = 3 - STRIKE_AT.filter((s) => p > s).length;
        count.textContent = String(left);
        count.parentElement?.classList.toggle('pf-zero', left === 0);
        closing.style.opacity = String(seg(p, CLOSE_AT - 0.04, CLOSE_AT));

        const next = [...STRIKE_AT.map((s) => p > s), p > CLOSE_AT];
        const key = next.join();
        if (key !== last) {
          last = key;
          setShown(next);
        }
      },
    };
  });

  return (
    <Stage
      ref={ref}
      id="compare"
      label="Public AI compared with private, on-premise AI"
      len="340vh"
      w={1300}
      h={800}
      head={<Head {...COMPARE} />}
      overlay={
        // Unscaled, so the closing line is full size and never cut off on small screens.
        <div
          data-closing
          className="pointer-events-none absolute inset-x-6 bottom-[clamp(28px,7vh,64px)] z-[5] mx-auto max-w-[900px] text-center text-[clamp(18px,2.2vw,24px)] font-medium leading-snug tracking-[-0.02em]"
          style={{ opacity: 0 }}
        >
          <MarkerText show={shown[3]} as="p">
            What is left is <Mark type="highlight" color="rgba(37,99,235,0.18)">the interesting part</Mark>: building things your people use.
          </MarkerText>
        </div>
      }
    >
      <div className="absolute inset-x-[40px] top-0 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_30px_70px_-50px_rgba(9,11,16,0.5)]">
        <div className="grid grid-cols-[1.1fr_1fr_1.25fr] border-b border-black/[0.08] bg-black/[0.02] text-[13px] font-semibold">
          {COMPARE.columns.map((c, i) => (
            <span key={c} className={`px-6 py-4 ${i === 2 ? 'bg-cobalt/[0.06] text-cobalt' : 'text-ink/60'}`}>{c}</span>
          ))}
        </div>
        {COMPARE.rows.map(([a, b, c], i) => (
          <div key={a} data-crow className="grid grid-cols-[1.1fr_1fr_1.25fr] border-b border-black/[0.06] text-[16px] last:border-0" style={{ opacity: 0 }}>
            <span className="px-6 py-[15px] font-medium">{a}</span>
            <span className="flex items-center gap-2.5 px-6 py-[15px] text-ink/55">
              <Minus className="h-4 w-4 shrink-0 text-ink/30" aria-hidden="true" />
              {b}
            </span>
            <span className="flex items-center gap-2.5 bg-cobalt/[0.04] px-6 py-[15px] font-medium">
              <span data-ctick className="pf-ctick grid h-5 w-5 shrink-0 place-items-center rounded-full" data-i={i}>
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              {c}
            </span>
          </div>
        ))}
      </div>

      <div className="absolute inset-x-[40px] top-[412px] grid grid-cols-[180px_1fr_1fr_1fr] gap-4">
        <div className="flex flex-col justify-center rounded-2xl bg-ink px-5 py-4 text-white transition-colors duration-500">
          <span data-count className="text-[64px] font-semibold leading-none tabular-nums">3</span>
          <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">blockers left</span>
        </div>
        {COMPARE.blockers.map((b, i) => (
          <div key={b.name} data-blocker className="rounded-2xl border border-black/[0.08] bg-white px-5 py-5 text-[16px] leading-relaxed" style={{ opacity: 0 }}>
            <span className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-ink/40">0{i + 1}</span>
            <MarkerText show={shown[i]} as="p">
              {b.before}
              <Mark type="strike" color="#e5484d" className="font-semibold">{b.name}</Mark>
              {b.after}
            </MarkerText>
          </div>
        ))}
      </div>

    </Stage>
  );
}
