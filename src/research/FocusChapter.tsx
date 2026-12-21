import { useRef } from 'react';
import { Cloud, Cpu, Database } from 'lucide-react';
import { FOCUS } from '@/content/research';
import { Head, Stage } from '@/platform/Stage';
import { $, $$, clamp, ease, eo, isPortrait, lerp, makeFit, seg, useScene } from '@/platform/engine';
import { CausalGraph } from './CausalGraph';

/*
 * The three research focus areas play one after another, each as a small
 * scene. Diagrams are abstract and carry only words from SourceofTruth.md.
 */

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

const RISKS = [
  [-46, -40],
  [54, -34],
  [-58, 30],
  [60, 36],
  [0, -64],
];

export function FocusChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const beats = $$('[data-beat]', el);
    const texts = $$('[data-btext]', el);
    const fills = $$('[data-bfill]', el);
    const labels = $$('[data-blabel]', el);
    const N = beats.length;

    // A: graph
    const gEdges = $$('[data-edge]', beats[0]);
    const gStrong = $$('[data-strong]', beats[0]);
    const gNodes = $$('[data-node]', beats[0]);
    // B: deployment
    const model = $('[data-model]', beats[1]);
    const risks = $$('[data-risk]', beats[1]);
    const link = $('[data-link]', beats[1]);
    // C: data
    const dots = $$('[data-pt]', beats[2]);
    const trend = $('[data-trend]', beats[2]);

    return {
      layout: () => fit.measure(),
      render(p) {
        const k = fit.collapse(p);
        const f = seg(p, 0.08, 1) * N;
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
        });

        // A: the graph draws, then the reason lights up.
        const a = clamp(f);
        gNodes.forEach((n, i) => (n.style.opacity = String(lerp(0.3, 1, eo(seg(a, 0.04 + i * 0.02, 0.14 + i * 0.02))))));
        gEdges.forEach((e, i) => e.style.setProperty('--d', String(ease(seg(a, 0.18 + i * 0.03, 0.32 + i * 0.03)))));
        gStrong.forEach((e) => e.classList.toggle('on', a > 0.6));

        // B: the model moves inside the walls and the risks around it fall away.
        const b = clamp(f - 1);
        const m = ease(seg(b, 0.15, 0.6));
        model.style.transform = `translate(${lerp(430, 120, m)}px, 210px)`;
        risks.forEach((r, i) => {
          const v = 1 - seg(b, 0.3 + i * 0.04, 0.52 + i * 0.04);
          r.style.opacity = String(v);
          r.style.transform = `translate(${lerp(430, 120, m) + RISKS[i][0]}px, ${210 + RISKS[i][1]}px) scale(${lerp(0.4, 1, v)})`;
        });
        link.style.setProperty('--d', String(ease(seg(b, 0.6, 0.78))));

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

  return (
    <Stage ref={ref} id="focus" label={FOCUS.heading} len="540vh" w={1200} h={640} head={<Head eyebrow={FOCUS.eyebrow} heading={FOCUS.heading} />}>
      {/* Progress rail */}
      <ol className="absolute inset-x-[40px] top-0 grid grid-cols-3 gap-5">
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

      {/* A: explainability */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]">
        <div className="absolute inset-0 rounded-3xl border border-black/[0.07] bg-white/70" />
        <CausalGraph className="absolute left-[60px] top-[20px] h-[480px] w-[455px]" />
      </div>

      {/* B: deployment */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]" style={{ opacity: 0, visibility: 'hidden' }}>
        <div className="absolute inset-0 rounded-3xl border border-black/[0.07] bg-white/70" />
        <svg className="absolute inset-0" width="560" height="520" viewBox="0 0 560 520" aria-hidden="true">
          <rect x="24" y="60" width="300" height="400" rx="16" fill="rgba(37,99,235,0.04)" stroke="rgba(9,11,16,0.18)" />
          <line x1="324" y1="80" x2="324" y2="440" stroke="rgba(9,11,16,0.55)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
          <path data-link d="M 116 380 V 262" pathLength={1} stroke="#10B981" strokeWidth="2" fill="none" style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 0))' }} />
        </svg>
        <p className="absolute left-[44px] top-[78px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Private, on-premise AI</p>
        <p className="absolute left-[350px] top-[78px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Public AI service</p>
        <Cloud className="absolute left-[400px] top-[120px] h-14 w-14 text-ink/25" strokeWidth={1.2} aria-hidden="true" />
        <span className="absolute left-[92px] top-[380px] grid h-12 w-12 place-items-center rounded-xl bg-ink/[0.06] text-ink/60">
          <Database className="h-5 w-5" aria-hidden="true" />
        </span>
        {RISKS.map((_, i) => (
          <span key={i} data-risk className="absolute left-0 top-0 h-4 w-4 rounded-full border-2 border-[#e5484d] bg-[#e5484d]/15" />
        ))}
        <span data-model className="absolute left-0 top-0 -ml-6 -mt-6 grid h-14 w-14 place-items-center rounded-2xl bg-ink text-white shadow-[0_18px_36px_-16px_rgba(9,11,16,0.7)] will-change-transform">
          <Cpu className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>

      {/* C: data quality */}
      <div data-beat className="absolute left-[600px] top-[90px] h-[520px] w-[560px]" style={{ opacity: 0, visibility: 'hidden' }}>
        <div className="absolute inset-0 rounded-3xl border border-black/[0.07] bg-white/70" />
        <svg className="absolute inset-0" width="560" height="520" viewBox="0 0 560 520" aria-hidden="true">
          <path d="M 60 30 V 460 H 540" stroke="rgba(9,11,16,0.3)" strokeWidth="1.5" fill="none" />
          <path data-trend d="M 70 430 L 540 120" pathLength={1} stroke="#2563EB" strokeWidth="2.5" fill="none" style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 0))' }} />
          {POINTS.map((_, i) => (
            <circle key={i} data-pt className="rs-pt" r="5.5" cx="0" cy="0" />
          ))}
        </svg>
        <p className="absolute bottom-[22px] right-[24px] font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Data quality →</p>
        <p className="absolute left-[20px] top-[250px] origin-left -rotate-90 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Model accuracy →</p>
      </div>
    </Stage>
  );
}
