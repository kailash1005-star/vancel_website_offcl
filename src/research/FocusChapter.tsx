import { useRef, useState, type ReactNode } from 'react';
import { BrainCircuit, Cloud, Database, Shield } from 'lucide-react';
import SmoothTab from '@/components/kokonutui/smooth-tab';
import SpotlightCard from '@/components/SpotlightCard';
import { DEPLOY, EXPLAIN, FOCUS } from '@/content/research';
import { Head, Stage } from '@/platform/Stage';
import { $, $$, clamp, ease, eo, isPortrait, lerp, makeFit, prefersReducedMotion, seg, useScene } from '@/platform/engine';
import { CausalGraph } from './CausalGraph';
import { INPUTS, STRONG_INPUT } from './inputs';

/*
 * The three research focus areas play one after another, each as a small
 * scene. Diagrams are abstract and carry only words from SourceofTruth.md.
 */

const N_BEATS = 3;
/** Scroll window of the chapter's beats (after the headline collapses). */
const BEAT_START = 0.08;

/** Deterministic scatter: a rising trend plus noise; some points are outliers. */
const POINTS = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const x = 70 + (i / 33) * 470;
  const trend = 430 - (x - 70) * 0.66;
  const outlier = i % 5 === 2;
  const noise = (r(1) - 0.5) * (outlier ? 260 : 70);
  return { x, y: Math.min(450, Math.max(30, trend + noise)), trend, outlier };
});

/* Beat A: the graph drawn at 260px wide inside the card. */
const G = { x: 92, y: 34, s: 260 / 360 };
const G_IN_Y = [70, 150, 230, 310].map((y) => G.y + y * G.s);
const G_IN_X = G.x + 40 * G.s;
const G_OUT = { x: G.x + 320 * G.s, y: G.y + 200 * G.s };
/** Abstract share of the decision per input, for the bars (no real figures). */
const WEIGHT = [0.4, 0.92, 0.28, 0.52];

/* Beat B: deployment. */
const ROW_Y = 224;
const DB_X = 88;
const WALL_X = 300;
const MODEL_OUT = 444;
const MODEL_IN = 238;
const PACKETS = 6;
const RISKS = [
  [-44, -42],
  [50, -36],
  [-54, 34],
  [56, 38],
];
/** Points of beat B where each step is shown fully. */
const STEP_AT = [0.3, 0.76];

function Card({ children }: { children: ReactNode }) {
  return (
    <SpotlightCard theme="light" spotlightColor="rgba(37,99,235,0.55)" spotlightSize={320} className="!absolute inset-0 !p-0">
      {children}
    </SpotlightCard>
  );
}

export function FocusChapter() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(DEPLOY[0].id);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const beats = $$('[data-beat]', el);
    const texts = $$('[data-btext]', el);
    const fills = $$('[data-bfill]', el);
    const labels = $$('[data-blabel]', el);
    // Phone copy of the progress rail (unscaled, so its labels are never cropped by the pan).
    const mFills = $$('[data-mfill]', el);
    const mLabels = $$('[data-mlabel]', el);
    const N = beats.length;
    const still = prefersReducedMotion();

    // A: explainability
    const A = beats[0];
    const gEdges = $$('[data-edge]', A);
    const gStrong = $$('[data-strong]', A);
    const gNodes = $$('[data-node]', A);
    const aChips = $$('[data-chip]', A);
    const aLines = $$('[data-in-line]', A);
    const aWhat = $('[data-what]', A);
    const aWhy = $('[data-why]', A);
    const aPanel = $('[data-panel]', A);
    const aRows = $$('[data-row]', A);
    const aBars = $$('[data-bar]', A);

    // B: deployment
    const B = beats[1];
    const model = $('[data-model]', B);
    const risks = $$('[data-risk]', B);
    const pkts = $$<SVGCircleElement>('[data-pkt]', B);
    const pipe = $<SVGLineElement>('[data-pipe]', B);
    const vPub = $$('[data-v="public"]', B);
    const vPri = $$('[data-v="private"]', B);
    const outZone = $('[data-zone-out]', B);
    let shown = DEPLOY[0].id;

    // C: data
    const dots = $$('[data-pt]', beats[2]);
    const trend = $('[data-trend]', beats[2]);

    return {
      always: true,
      layout: () => fit.measure(),
      render(p, now) {
        const k = fit.collapse(p);
        const f = seg(p, BEAT_START, 1) * N;
        if (isPortrait()) {
          // Each area: its words first, then pan across to its diagram.
          const L = clamp(f - Math.min(N - 1, Math.floor(f)));
          const u = ease(seg(L, 0.12, 0.3));
          fit.place(k, lerp(255, 880, u), lerp(500, 600, u));
        } else fit.place(k);

        beats.forEach((b, i) => {
          const d = f - (i + 0.5);
          const vis = i === 0 && d < 0 ? 1 : i === N - 1 && d > 0 ? 1 : 1 - seg(Math.abs(d), 0.36, 0.5);
          const o = String(vis);
          b.style.opacity = o;
          b.style.visibility = vis < 0.01 ? 'hidden' : '';
          b.style.transform = `translateY(${(1 - vis) * (d > 0 ? -36 : 48)}px) scale(${lerp(0.96, 1, vis)})`;
          texts[i].style.opacity = o;
          texts[i].style.visibility = vis < 0.01 ? 'hidden' : '';
          texts[i].style.transform = `translateY(${(1 - vis) * (d > 0 ? -24 : 30)}px)`;
          fills[i].style.transform = `scaleX(${clamp(f - i)})`;
          labels[i].classList.toggle('on', f >= i && (f < i + 1 || i === N - 1));
          if (mFills[i]) mFills[i].style.transform = `scaleX(${clamp(f - i)})`;
          if (mLabels[i]) {
            const on = f >= i && (f < i + 1 || i === N - 1);
            mLabels[i].style.opacity = on ? '1' : '0';
          }
        });

        // A: inputs, then the graph, then the answer, then the reason.
        const a = clamp(f);
        const lit = a > 0.56;
        aChips.forEach((c, i) => {
          c.style.opacity = String(lerp(0.35, 1, eo(seg(a, 0.02 + i * 0.02, 0.1 + i * 0.02))));
          c.classList.toggle('on', i === STRONG_INPUT && lit);
        });
        aLines.forEach((l, i) => l.classList.toggle('on', i === STRONG_INPUT && lit));
        gNodes.forEach((n, i) => (n.style.opacity = String(lerp(0.3, 1, eo(seg(a, 0.06 + i * 0.02, 0.16 + i * 0.02))))));
        gEdges.forEach((e, i) => e.style.setProperty('--d', String(ease(seg(a, 0.14 + i * 0.025, 0.28 + i * 0.025)))));
        gStrong.forEach((e) => e.classList.toggle('on', lit));
        aWhat.style.opacity = String(lerp(0.35, 1, seg(a, 0.34, 0.42)));
        const w = eo(seg(a, 0.56, 0.66));
        aWhy.style.opacity = String(w);
        aWhy.style.transform = `translateY(${(1 - w) * 10}px)`;
        aPanel.style.opacity = String(lerp(0.55, 1, seg(a, 0.44, 0.52)));
        const grow = ease(seg(a, 0.46, 0.7));
        aBars.forEach((bar, i) => bar.style.setProperty('--w', String(WEIGHT[i] * grow)));
        aRows.forEach((r, i) => r.classList.toggle('on', i === STRONG_INPUT && lit));

        // B: step 1, the model at a public service and data crossing the
        // firewall; step 2, the model moves inside and the data stays home.
        const b = clamp(f - 1);
        const move = ease(seg(b, 0.46, 0.62));
        const mx = lerp(MODEL_OUT, MODEL_IN, move);
        model.style.transform = `translate(${mx}px, ${ROW_Y}px)`;
        const end = mx - 34;
        pipe.setAttribute('x2', String(end));
        const t = still ? 0 : now / 1700;
        pkts.forEach((c, i) => {
          const ph = (t + i / PACKETS) % 1;
          const x = lerp(DB_X + 34, end, ph);
          c.setAttribute('cx', String(x));
          c.style.opacity = String(Math.min(1, ph * 8, (1 - ph) * 8));
          c.style.fill = x > WALL_X ? '#E5484D' : '#10B981';
        });
        const gone = seg(b, 0.46, 0.58);
        risks.forEach((r, i) => {
          const v = 1 - seg(gone, i * 0.12, 0.5 + i * 0.12);
          r.style.opacity = String(v);
          r.style.transform = `translate(${mx + RISKS[i][0]}px, ${ROW_Y + RISKS[i][1]}px) scale(${lerp(0.4, 1, v)})`;
        });
        outZone.style.opacity = String(lerp(1, 0.45, move));
        const s = seg(b, 0.5, 0.6);
        vPub.forEach((v) => (v.style.opacity = String(1 - s)));
        vPri.forEach((v) => (v.style.opacity = String(s)));
        const next = b > 0.55 ? DEPLOY[1].id : DEPLOY[0].id;
        if (next !== shown) {
          shown = next;
          setStep(next);
        }

        // C: outliers drop out, the rest settle onto the trend, the line draws.
        const c = clamp(f - 2);
        const settle = ease(seg(c, 0.38, 0.72));
        dots.forEach((d, i) => {
          const pt = POINTS[i];
          if (pt.outlier) {
            const drop = ease(seg(c, 0.16 + (i % 3) * 0.04, 0.38 + (i % 3) * 0.04));
            d.classList.toggle('bad', c > 0.1);
            d.style.opacity = String(1 - drop);
            d.style.transform = `translate(${pt.x}px, ${pt.y + drop * 40}px)`;
          } else {
            d.style.opacity = '1';
            d.style.transform = `translate(${pt.x}px, ${lerp(pt.y, pt.trend + (pt.y - pt.trend) * 0.25, settle)}px)`;
          }
        });
        trend.style.setProperty('--d', String(ease(seg(c, 0.6, 0.85))));
      },
    };
  });

  /** Clicking a step scrolls to where that step plays. */
  const goToStep = (id: string) => {
    const el = ref.current;
    if (!el) return;
    const i = Math.max(0, DEPLOY.findIndex((d) => d.id === id));
    const p = BEAT_START + ((1 + STEP_AT[i]) / N_BEATS) * (1 - BEAT_START);
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + p * (el.offsetHeight - window.innerHeight), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <Stage
      ref={ref}
      id="focus"
      label={FOCUS.heading}
      len="560vh"
      w={1200}
      h={640}
      head={<Head eyebrow={FOCUS.eyebrow} heading={FOCUS.heading} />}
      overlay={
        /* Phones (portrait): a compact rail across the screen with the active area's name. */
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-[92px] z-[5] hidden portrait:block">
          <div className="grid grid-cols-3 gap-2">
            {FOCUS.areas.map((a) => (
              <span key={a.id} className="block h-[3px] overflow-hidden rounded-full bg-ink/10">
                <span data-mfill className="block h-full origin-left bg-cobalt" style={{ transform: 'scaleX(0)' }} />
              </span>
            ))}
          </div>
          <div className="relative mt-3 h-4">
            {FOCUS.areas.map((a, i) => (
              <span
                key={a.id}
                data-mlabel
                className="absolute inset-0 truncate font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55 transition-opacity duration-300"
                style={{ opacity: i ? 0 : 1 }}
              >
                0{i + 1} · {a.title.replace(/\.$/, '')}
              </span>
            ))}
          </div>
        </div>
      }
    >
      {/* Progress rail (landscape; phones use the compact copy above) */}
      <ol className="absolute inset-x-[40px] top-0 grid grid-cols-3 gap-5 portrait:hidden">
        {FOCUS.areas.map((a, i) => (
          <li key={a.id} data-blabel className="rs-blabel">
            <span className="block h-[3px] overflow-hidden rounded-full bg-ink/10">
              <span data-bfill className="block h-full origin-left bg-cobalt" style={{ transform: 'scaleX(0)' }} />
            </span>
            <span className="mt-3 block font-mono text-[12px] uppercase tracking-[0.16em] text-ink/40">0{i + 1} · {a.title.replace(/\.$/, '')}</span>
          </li>
        ))}
      </ol>

      {/* Text per area */}
      {FOCUS.areas.map((a, i) => (
        <div key={a.id} data-btext className="absolute left-[40px] top-[190px] w-[430px]" style={i ? { opacity: 0, visibility: 'hidden' } : undefined}>
          <p className="font-mono text-[13px] tracking-[0.16em] text-cobalt">0{i + 1}</p>
          <h3 className="mt-3 text-[40px] font-semibold leading-[1.06] tracking-[-0.03em]">{a.title}</h3>
          <p className="mt-5 text-[19px] leading-relaxed text-ink/60">{a.line}</p>
        </div>
      ))}

      {/* A: explainability. Inputs → model → answer, then the reason. */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]">
        <Card>
          <p className="absolute left-[28px] top-[16px] font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/40">Inputs</p>
          <svg className="absolute inset-0" width="560" height="520" viewBox="0 0 560 520" aria-hidden="true">
            {G_IN_Y.map((y) => (
              <path key={y} data-in-line className="rs-flow" d={`M 70 ${y} H ${G_IN_X - 8}`} stroke="rgba(9,11,16,0.28)" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}
            <path d={`M ${G_OUT.x + 8} ${G_OUT.y} H 346`} stroke="rgba(9,11,16,0.35)" strokeWidth="1.5" />
          </svg>
          {INPUTS.map(({ label, Icon }, i) => (
            <span key={label} data-chip title={label} className="rs-chip absolute grid h-10 w-10 place-items-center rounded-xl border border-black/[0.08] bg-white shadow-sm" style={{ left: 28, top: G_IN_Y[i] - 20, opacity: 0.35 }}>
              <span className="rs-chip-ic grid h-8 w-8 place-items-center rounded-lg text-ink/70">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </span>
          ))}
          <CausalGraph className="absolute" style={{ left: G.x, top: G.y, width: 360 * G.s, height: 380 * G.s }} />
          <div data-what className="absolute left-[350px] rounded-full border border-ink/15 bg-white px-4 py-2 text-[14px] font-medium shadow-sm" style={{ top: G_OUT.y - 19, opacity: 0.35 }}>
            {EXPLAIN.what}
          </div>
          <div data-why className="absolute left-[350px] rounded-full bg-cobalt px-4 py-2 text-[14px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(37,99,235,0.8)]" style={{ top: G_OUT.y - 74, opacity: 0 }}>
            {EXPLAIN.why}
          </div>

          {/* Which input mattered most */}
          <div data-panel className="absolute inset-x-[24px] bottom-[22px] rounded-2xl border border-black/[0.06] bg-[#f6f7f9] px-5 py-4" style={{ opacity: 0.55 }}>
            <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.18em]">
              <span className="text-cobalt">{EXPLAIN.why}</span>
              <span className="text-ink/35">Illustrative</span>
            </div>
            <ul className="space-y-2">
              {INPUTS.map(({ label, Icon }) => (
                <li key={label} data-row className="rs-row grid grid-cols-[20px_112px_1fr] items-center gap-2 text-[13px] text-ink/60">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                  <span className="block h-[7px] overflow-hidden rounded-full bg-ink/[0.06]">
                    <span data-bar className="rs-bar block h-full rounded-full" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* B: deployment. Two steps, before and after. */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]" style={{ opacity: 0, visibility: 'hidden' }}>
        <Card>
          <div className="absolute inset-x-0 top-[16px] flex justify-center">
            <SmoothTab
              items={DEPLOY.map((d) => ({ id: d.id, title: d.tab }))}
              value={step}
              onChange={goToStep}
              hidePanels
              label="Deployment"
              className="max-w-none"
              activeColor="bg-ink"
              activeTextColor="text-white"
            />
          </div>

          {/* Zones */}
          <div className="absolute left-[24px] top-[72px] h-[298px] w-[266px] rounded-2xl border border-cobalt/25 bg-cobalt/[0.04]" />
          <div data-zone-out className="absolute left-[310px] top-[72px] h-[298px] w-[226px] rounded-2xl border border-black/[0.1] bg-ink/[0.025]" />
          <p className="absolute left-[40px] top-[86px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-cobalt">Your infrastructure</p>
          <p className="absolute left-[326px] top-[86px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink/50">Provider’s servers</p>
          <Cloud className="absolute left-[376px] top-[158px] h-[136px] w-[136px] text-ink/[0.07]" strokeWidth={1} aria-hidden="true" />

          <svg className="absolute inset-0" width="560" height="520" viewBox="0 0 560 520" aria-hidden="true">
            <line x1={WALL_X} y1="76" x2={WALL_X} y2="366" stroke="rgba(9,11,16,0.5)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
            <line data-pipe x1={DB_X + 30} y1={ROW_Y} x2={MODEL_OUT - 34} y2={ROW_Y} stroke="rgba(9,11,16,0.16)" strokeWidth="2" />
            {Array.from({ length: PACKETS }, (_, i) => (
              <circle key={i} data-pkt className="rs-pkt" cx={DB_X} cy={ROW_Y} r="5" style={{ opacity: 0 }} />
            ))}
          </svg>
          <span className="absolute top-[336px] flex -translate-x-1/2 items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/60" style={{ left: WALL_X }}>
            <Shield className="h-3 w-3" aria-hidden="true" />
            Firewall
          </span>

          {/* Your data */}
          <div className="absolute flex w-[90px] -translate-x-1/2 flex-col items-center" style={{ left: DB_X, top: ROW_Y - 28 }}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-black/[0.08] bg-white text-ink/70 shadow-sm">
              <Database className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="mt-2 text-[12.5px] font-medium text-ink/65">Your data</span>
          </div>

          {RISKS.map((_, i) => (
            <span key={i} data-risk className="absolute left-0 top-0 -ml-2 -mt-2 h-4 w-4 rounded-full border-2 border-[#e5484d] bg-[#e5484d]/[0.15]" />
          ))}
          <div data-model className="absolute left-0 top-0 will-change-transform">
            <div className="-ml-7 -mt-7 flex w-14 flex-col items-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-white shadow-[0_18px_36px_-16px_rgba(9,11,16,0.7)]">
                <BrainCircuit className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="mt-2 text-[12.5px] font-medium text-ink/65">Model</span>
            </div>
          </div>

          {/* What changes, in the words of the comparison table */}
          <dl className="absolute inset-x-[24px] bottom-[22px] divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06] bg-[#f6f7f9] px-5">
            {DEPLOY[0].rows.map((row, r) => (
              <div key={row.k} className="flex items-center justify-between gap-4 py-3.5">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/45">{row.k}</dt>
                <dd className="relative h-5 flex-1 text-right text-[14.5px] font-medium">
                  {DEPLOY.map((d, i) => (
                    <span key={d.id} data-v={d.id} className="absolute inset-0 flex items-center justify-end gap-2" style={{ opacity: i ? 0 : 1 }}>
                      <span className={`h-2 w-2 rounded-full ${i ? 'bg-emerald-verified' : 'bg-[#e5484d]'}`} aria-hidden="true" />
                      {d.rows[r].v}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {/* C: data quality */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]" style={{ opacity: 0, visibility: 'hidden' }}>
        <Card>
          <svg className="absolute inset-0" width="560" height="520" viewBox="0 0 560 520" aria-hidden="true">
            <path d="M 60 30 V 460 H 540" stroke="rgba(9,11,16,0.3)" strokeWidth="1.5" fill="none" />
            <path data-trend d="M 70 430 L 540 120" pathLength={1} stroke="#2563EB" strokeWidth="2.5" fill="none" style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 0))' }} />
            {POINTS.map((_, i) => (
              <circle key={i} data-pt className="rs-pt" r="5.5" cx="0" cy="0" />
            ))}
          </svg>
          <p className="absolute bottom-[22px] right-[24px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Data quality →</p>
          <p className="absolute left-[20px] top-[250px] origin-left -rotate-90 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Model accuracy →</p>
        </Card>
      </div>
    </Stage>
  );
}
