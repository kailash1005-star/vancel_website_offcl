import { useRef, type ReactNode } from 'react';
import { Check, FileText, KeyRound, Scale, ShieldCheck } from 'lucide-react';
import AICitations, { type AnswerPart, type CitationSource } from '@/components/kokonutui/ai-citations';
import { SAFETY } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { $, $$, ease, lerp, makeFit, placeWithPan, seg, useScene } from '../engine';

/*
 * The answer lifts and the layers that make it trustworthy separate below it:
 * the source data, the access log, the explanation of the decision and the
 * governance check. Labels stay flat (outside the 3D stack) so they read
 * clearly. Everything shown is example data.
 */

const PARTS: AnswerPart[] = [
  { text: 'Application L-2291 needs a second review. ' },
  { text: 'The declared income is higher than the bank statements show', cite: ['src'] },
  { text: '. ' },
  { text: 'Only the risk team and the model opened the file, and nothing was exported', cite: ['log'] },
  { text: '. ' },
  { text: 'The income gap was the biggest factor in the decision', cite: ['why'] },
  { text: ', and the check is recorded against your governance framework', cite: ['gov'] },
  { text: '.' },
];

const SOURCES: CitationSource[] = [
  { id: 'src', title: 'Loan file L-2291', site: 'Source data', url: '#safety', snippet: 'Declared income ₹1,20,000 a month. Six months of bank statements average ₹74,000.' },
  { id: 'log', title: 'Access log, 14 Nov', site: 'Access log', url: '#safety', snippet: '09:02 R. Iyer opened L-2291 (risk team). 09:03 an export to an outside service was blocked.' },
  { id: 'why', title: 'Why the model decided', site: 'Explanation', url: '#safety', snippet: 'Income gap +0.41 · large transfer before applying +0.18 · long account history −0.12' },
  { id: 'gov', title: 'Governance record', site: 'Governance', url: '#safety', snippet: 'Mapped to the NIST AI RMF functions: Govern, Map, Measure, Manage.' },
];

const LABELS = [
  { n: '', t: 'The answer' },
  { n: '1', t: 'Source data' },
  { n: '2', t: 'Access log' },
  { n: '3', t: 'Why the model decided' },
  { n: '4', t: 'Governance check' },
];

const W = 600;
const H = 350;

function Layer({ x, title, Icon, children }: { x: number; title: string; Icon: typeof FileText; children: ReactNode }) {
  return (
    <div data-layer={x} className="absolute inset-0 rounded-2xl border border-black/[0.08] bg-white p-6 shadow-[0_24px_48px_-30px_rgba(9,11,16,0.5)]" style={{ backfaceVisibility: 'hidden' }}>
      <span className="pf-anc absolute right-0 top-8 h-px w-px" />
      <p className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">
        <Icon className="h-4 w-4 text-cobalt" aria-hidden="true" /> {title}
      </p>
      {children}
    </div>
  );
}

export function SafetyChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const xw = $('[data-xw]', el);
    const layers = $$('[data-layer]', el);
    const stage = $('.pf-stage', el);
    const labels = $$('[data-label]', el);
    const marks = $$('[data-hl]', el);

    return {
      layout: () => fit.measure(),
      render(p) {
        placeWithPan(fit, fit.collapse(p), p, 1300);
        const k = ease(seg(p, 0.1, 0.55));
        xw.style.transform = `translateY(${lerp(0, -300, k)}px) rotateX(${lerp(0, 58, k)}deg) rotateZ(${lerp(0, -22, k)}deg) scale(${lerp(1.1, 0.58, k)})`;
        layers.forEach((l) => {
          l.style.transform = `translateZ(${-Number(l.dataset.layer) * 195 * k}px)`;
        });
        const sr = stage.getBoundingClientRect();
        const sw = stage.clientWidth;
        labels.forEach((lab) => {
          const i = Number(lab.dataset.label);
          const layer = layers.find((l) => Number(l.dataset.layer) === i);
          const a = layer ? $('.pf-anc', layer).getBoundingClientRect() : null;
          if (!a) return;
          const x = Math.min(a.left - sr.left + 28, sw - lab.offsetWidth - 12);
          lab.style.transform = `translate(${x}px,${a.top - sr.top - lab.offsetHeight / 2}px)`;
          lab.style.opacity = String(seg(p, 0.5 + i * 0.05, 0.6 + i * 0.05));
        });
        marks.forEach((m) => m.classList.toggle('on', p > 0.62 + Number(m.dataset.hl) * 0.05));
      },
    };
  });

  return (
    <Stage
      ref={ref}
      id="safety"
      label="AI safety"
      len="360vh"
      w={1300}
      h={860}
      example
      head={<Head {...SAFETY} />}
      overlay={
        <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
          {LABELS.map((l, i) => (
            <span key={l.t} data-label={i} className="absolute left-0 top-0 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-black/[0.08] bg-white/90 px-3 py-1.5 text-[12.5px] font-medium text-ink shadow-sm opacity-0 backdrop-blur">
              {l.n && <span className="grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white">{l.n}</span>}
              {l.t}
            </span>
          ))}
        </div>
      }
    >
      <div className="absolute inset-0" style={{ perspective: 2600 }}>
        <div data-xw className="absolute will-change-transform" style={{ left: (1300 - W) / 2, top: 300, width: W, height: H, transformStyle: 'preserve-3d' }}>
          <Layer x={4} title="Governance check" Icon={Scale}>
            <div className="grid grid-cols-2 gap-2.5">
              {['Govern', 'Map', 'Measure', 'Manage'].map((f) => (
                <span key={f} className="flex items-center gap-2 rounded-lg border border-black/[0.08] px-3 py-2.5 text-[14px] font-medium">
                  <Check className="h-4 w-4 text-emerald-verified" aria-hidden="true" />
                  {f}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-ink/65">
              <mark data-hl="4" className="pf-hl">Mapped to the NIST AI Risk Management Framework</mark>, with ISO/IEC 42001 and EU AI Act expectations in view.
            </p>
          </Layer>
          <Layer x={3} title="Why the model decided" Icon={Scale}>
            {[
              ['Income does not match statements', 0.41],
              ['Large transfer before applying', 0.18],
              ['Long account history', -0.12],
            ].map(([t, v]) => {
              const n = v as number;
              return (
                <div key={t as string} className="mb-3 grid grid-cols-[1fr_150px_46px] items-center gap-3 text-[13.5px]">
                  <span>{n === 0.41 ? <mark data-hl="3" className="pf-hl">{t as string}</mark> : (t as string)}</span>
                  <span className="relative h-2 rounded-full bg-black/[0.05]">
                    <span className={`absolute top-0 h-2 rounded-full ${n > 0 ? 'left-1/2 bg-cobalt' : 'right-1/2 bg-ink/30'}`} style={{ width: `${Math.abs(n) * 100}%` }} />
                    <span className="absolute left-1/2 top-[-3px] h-[14px] w-px bg-ink/25" />
                  </span>
                  <span className="text-right font-mono text-[12px] tabular-nums text-ink/60">{n > 0 ? '+' : '−'}{Math.abs(n).toFixed(2)}</span>
                </div>
              );
            })}
            <p className="mt-2 text-[12.5px] text-ink/50">Causal factors that moved the decision, not only what was predicted.</p>
          </Layer>
          <Layer x={2} title="Access log" Icon={KeyRound}>
            <div className="space-y-2 font-mono text-[12.5px]">
              <p className="flex justify-between"><span>09:02 · R. Iyer opened L-2291</span><span className="text-emerald-700">allowed</span></p>
              <p className="flex justify-between"><span>09:02 · Model read 6 statements</span><span className="text-emerald-700">allowed</span></p>
              <p className="flex justify-between"><mark data-hl="2" className="pf-hl">09:03 · Export to an outside service</mark><span className="text-red-600">blocked</span></p>
              <p className="flex justify-between text-ink/45"><span>09:03 · Decision written to the log</span><span>recorded</span></p>
            </div>
          </Layer>
          <Layer x={1} title="Source data · loan file L-2291" Icon={FileText}>
            <div className="grid grid-cols-2 gap-3 text-[13.5px]">
              <div className="rounded-lg bg-black/[0.03] p-3">
                <p className="text-[11px] text-ink/45">Declared income</p>
                <p className="text-[20px] font-semibold tabular-nums">₹1,20,000 / mo</p>
              </div>
              <div className="rounded-lg bg-black/[0.03] p-3">
                <p className="text-[11px] text-ink/45">Bank statements, 6-month average</p>
                <p className="text-[20px] font-semibold tabular-nums">₹74,000 / mo</p>
              </div>
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-ink/65">
              Statements from the core banking system, read only. <mark data-hl="1" className="pf-hl">The declared figure is 62% above what the account shows.</mark>
            </p>
          </Layer>
          <div data-layer={0} className="absolute inset-0 overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(9,11,16,0.45)]">
            <span className="pf-anc absolute right-0 top-8 h-px w-px" />
            <p className="mb-3 flex items-center gap-2 text-[13px]">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[9px] font-semibold text-white">RI</span>
              <span className="text-ink/60">Why does application L-2291 need a second review?</span>
            </p>
            <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold">
              <img src="/assets/vancel-mark-exact.png" alt="" className="h-4 w-4 object-contain" /> Vancel
              <ShieldCheck className="ml-auto h-4 w-4 text-emerald-verified" aria-label="Explained and logged" />
            </p>
            <AICitations parts={PARTS} sources={SOURCES} />
          </div>
        </div>
      </div>
    </Stage>
  );
}
