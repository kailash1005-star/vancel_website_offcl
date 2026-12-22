import { useRef } from 'react';
import { Check, Database, FileSpreadsheet, ScanLine, Users, Warehouse, X } from 'lucide-react';
import { DATA } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { $, $$, ease, eo, isPortrait, lerp, makeFit, seg, useScene } from '../engine';

/*
 * Records flow through the pipeline in the order SourceofTruth.md gives:
 * extract, remove duplicates, remove outliers and unusable records, label,
 * load into a governed warehouse. All records are example data.
 */

const SOURCES = [
  { name: 'Core banking', Icon: Database },
  { name: 'CRM', Icon: Users },
  { name: 'Spreadsheets', Icon: FileSpreadsheet },
  { name: 'Scanned forms', Icon: ScanLine },
];

type Rec = {
  id: string;
  name: string;
  income: string;
  src: number;
  /** Index of the record this one duplicates. */
  dup?: number;
  bad?: 'outlier' | 'unusable';
  label?: string;
};

const RECORDS: Rec[] = [
  { id: 'C-1042', name: 'Asha Rao', income: '₹84,000 / mo', src: 0, label: 'Salaried · verified' },
  { id: 'C-2210', name: 'Vikram Shah', income: '₹1,20,000 / mo', src: 1, label: 'Business owner' },
  { id: 'C-1042', name: 'Asha Rao', income: '₹84,000 / mo', src: 2, dup: 0 },
  { id: 'C-3307', name: 'Meera Nair', income: '₹66,500 / mo', src: 3, label: 'Salaried · verified' },
  { id: 'C-4415', name: 'Arjun Das', income: '₹9,99,99,999 / mo', src: 2, bad: 'outlier' },
  { id: 'C-5120', name: 'Farah Ali', income: '₹72,000 / mo', src: 1, label: 'Salaried · verified' },
  { id: 'C-3307', name: 'Meera Nair', income: '₹66,500 / mo', src: 0, dup: 3 },
  { id: 'C-6034', name: '—', income: '—', src: 3, bad: 'unusable' },
  { id: 'C-7781', name: 'Kiran Patel', income: '₹95,000 / mo', src: 0, label: 'Self-employed' },
  { id: 'C-8890', name: 'Neha Joshi', income: '₹58,000 / mo', src: 2, label: 'Salaried · verified' },
];

const KEPT = RECORDS.map((r, i) => (r.dup == null && !r.bad ? i : -1)).filter((i) => i >= 0);

// Design-space geometry (1300 × 760).
const CARD_W = 250;
const SRC_X = 20;
const SRC_Y = (i: number) => 190 + i * 92;
/** A loose, slightly rotated pile in the middle. */
const MESSY = [
  [300, 150, -4],
  [570, 128, 3],
  [342, 238, 5],
  [600, 222, -3],
  [318, 330, -2],
  [584, 318, 4],
  [372, 424, 3],
  [612, 418, -5],
  [330, 520, -3],
  [590, 516, 2],
];
const WH_X = 880;
const WH_ROW = (i: number) => 248 + i * 62;
const STAGE_AT = [0, 0.22, 0.4, 0.56, 0.72];

export function DataChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const cards = $$('[data-rec]', el);
    const tags = $$('[data-tag]', el);
    const rows = $$('[data-whrow]', el);
    const ticks = $$('[data-stage]', el);
    const fill = $('[data-fill]', el);
    const line = $('[data-line]', el);
    const foot = $('[data-foot]', el);
    const srcs = $$('[data-src]', el);
    let stage = -1;

    return {
      layout: () => fit.measure(),
      render(p0) {
        const k = fit.collapse(p0);
        const p = seg(p0, 0.08, 1);
        if (isPortrait()) {
          // Follow the work: the pile while it is cleaned, then the warehouse.
          const u = ease(seg(p, 0.66, 0.78));
          fit.place(k, lerp(430, 1080, u), lerp(860, 440, u));
        } else fit.place(k);

        srcs.forEach((s, i) => (s.style.opacity = String(0.35 + 0.65 * seg(p, i * 0.03, 0.08 + i * 0.03))));

        cards.forEach((c, i) => {
          const r = RECORDS[i];
          const [mx, my, mr] = MESSY[i];
          // Extract: fly from the source badge into the pile.
          const ex = eo(seg(p, 0.02 + i * 0.016, 0.12 + i * 0.016));
          let x = lerp(SRC_X + 40, mx, ex);
          let y = lerp(SRC_Y(r.src) + 4, my, ex);
          let rot = lerp(0, mr, ex);
          let o = seg(p, 0.02 + i * 0.016, 0.05 + i * 0.016);
          let s = lerp(0.8, 1, ex);

          if (r.dup != null) {
            // Deduplicate: slide onto the twin and merge into it.
            const d = ease(seg(p, 0.24, 0.36));
            const [tx, ty, tr] = MESSY[r.dup];
            x = lerp(x, tx, d);
            y = lerp(y, ty, d);
            rot = lerp(rot, tr, d);
            o *= 1 - seg(p, 0.33, 0.37);
          }
          if (r.bad) {
            // Clean: flagged, then dropped.
            const drop = ease(seg(p, 0.46, 0.55));
            y += drop * 90;
            rot += drop * (i % 2 ? 8 : -8);
            o *= 1 - drop;
            c.classList.toggle('pf-bad', p > 0.42);
          }
          if (r.dup == null && !r.bad) {
            // Load: line up into the warehouse, then hand over to the table row.
            const row = KEPT.indexOf(i);
            const l = ease(seg(p, 0.72 + row * 0.02, 0.86 + row * 0.02));
            x = lerp(x, WH_X + 20, l);
            y = lerp(y, WH_ROW(row) - 6, l);
            rot = lerp(rot, 0, l);
            s = lerp(s, 0.96, l);
            o *= 1 - seg(p, 0.84 + row * 0.02, 0.88 + row * 0.02);
          }
          c.classList.toggle('pf-merged', r.dup == null && RECORDS.some((q) => q.dup === i) && p > 0.36);
          c.style.opacity = String(o);
          c.style.visibility = o < 0.01 ? 'hidden' : '';
          c.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${s})`;
        });

        tags.forEach((t, j) => {
          const v = eo(seg(p, 0.57 + j * 0.022, 0.64 + j * 0.022));
          t.style.opacity = String(v);
          t.style.transform = `translateX(${(1 - v) * -10}px)`;
        });
        rows.forEach((r, j) => {
          const v = seg(p, 0.84 + j * 0.02, 0.88 + j * 0.02);
          r.style.opacity = String(v);
        });

        const at = STAGE_AT.reduce((a, s, i) => (p >= s ? i : a), 0);
        fill.style.transform = `scaleX(${seg(p, 0, 0.92)})`;
        if (at !== stage) {
          stage = at;
          ticks.forEach((t, i) => {
            t.classList.toggle('on', i <= at);
            t.classList.toggle('now', i === at);
          });
          line.textContent = DATA.stages[at].line;
        }
        foot.style.opacity = String(seg(p, 0.9, 0.97));
      },
    };
  });

  return (
    <Stage
      ref={ref}
      id="data"
      label="Data engineering"
      len="440vh"
      w={1300}
      h={760}
      example
      head={<Head {...DATA} />}
      overlay={
        // Unscaled, so it always fits the screen (the portrait camera follows the warehouse).
        <p
          data-foot
          className="pointer-events-none absolute inset-x-6 bottom-12 z-[5] mx-auto max-w-[760px] text-center text-[15px] leading-relaxed text-ink/60 opacity-0 md:bottom-10"
        >
          {DATA.footer}
        </p>
      }
    >
      {/* Pipeline rail */}
      <div className="absolute inset-x-[120px] top-[10px]">
        <div className="relative h-px bg-ink/10">
          <div data-fill className="absolute inset-0 origin-left bg-cobalt" style={{ transform: 'scaleX(0)' }} />
        </div>
        <ol className="-mt-[7px] flex justify-between">
          {DATA.stages.map((s) => (
            <li key={s.id} data-stage className="pf-stage-tick flex flex-col items-center gap-2">
              <span className="h-[13px] w-[13px] rounded-full border-2 border-ink/20 bg-white" />
              <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink/40">{s.label}</span>
            </li>
          ))}
        </ol>
        <p data-line className="mt-4 text-center text-[17px] font-medium text-ink/75">{DATA.stages[0].line}</p>
      </div>

      {/* Source systems */}
      {SOURCES.map(({ name, Icon }, i) => (
        <div key={name} data-src className="absolute flex h-[60px] w-[200px] items-center gap-3 rounded-xl border border-black/[0.08] bg-white px-4 text-[14px] font-medium shadow-sm" style={{ left: SRC_X, top: SRC_Y(i) }}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-cobalt/10 text-cobalt"><Icon className="h-4 w-4" aria-hidden="true" /></span>
          {name}
        </div>
      ))}

      {/* Warehouse */}
      <div className="absolute rounded-2xl border border-black/[0.08] bg-white/70 p-4 shadow-[0_30px_60px_-40px_rgba(9,11,16,0.4)]" style={{ left: WH_X, top: 170, width: 400, height: 470 }}>
        <p className="flex items-center gap-2 text-[14px] font-semibold">
          <Warehouse className="h-4 w-4 text-cobalt" aria-hidden="true" /> Governed warehouse
          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-700">Ready for AI</span>
        </p>
        <div className="mt-3 grid grid-cols-[80px_1fr_120px] border-b border-black/[0.08] pb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/40">
          <span>ID</span>
          <span>Customer</span>
          <span>Label</span>
        </div>
      </div>
      {KEPT.map((ri, j) => {
        const r = RECORDS[ri];
        return (
          <div key={`row-${ri}`} data-whrow className="absolute grid grid-cols-[80px_1fr_120px] items-center rounded-lg border border-black/[0.06] bg-white px-3 text-[13px] opacity-0" style={{ left: WH_X + 16, top: WH_ROW(j), width: 368, height: 50 }}>
            <span className="font-mono text-[11.5px] text-ink/50">{r.id}</span>
            <span className="truncate">{r.name}<span className="block text-[11px] text-ink/45">{r.income}</span></span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-700"><Check className="h-3 w-3" aria-hidden="true" />{r.label}</span>
          </div>
        );
      })}

      {/* Records */}
      {RECORDS.map((r, i) => (
        <div key={`${r.id}-${i}`} data-rec className="pf-rec absolute left-0 top-0 origin-center rounded-xl border border-black/[0.09] bg-white px-3.5 py-2.5 shadow-[0_10px_24px_-16px_rgba(9,11,16,0.45)] will-change-transform" style={{ width: CARD_W }}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-ink/45">{r.id}</span>
            <span className="pf-flag hidden items-center gap-1 rounded bg-red-500/10 px-1.5 text-[10px] font-semibold text-red-600">
              <X className="h-3 w-3" aria-hidden="true" />{r.bad === 'outlier' ? 'Outlier' : 'Unusable'}
            </span>
            <span className="pf-mergetag hidden rounded bg-cobalt/10 px-1.5 text-[10px] font-semibold text-cobalt">Merged</span>
          </div>
          <p className="pf-rec-name text-[14px] font-medium">{r.name}</p>
          <p className="pf-rec-inc text-[12px] text-ink/55">{r.income}</p>
          {r.label && (
            <span data-tag className="mt-1.5 inline-flex rounded-full bg-emerald-verified/[0.12] px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 opacity-0">
              {r.label}
            </span>
          )}
        </div>
      ))}

    </Stage>
  );
}
