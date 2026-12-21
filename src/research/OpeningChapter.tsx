import { useRef, useState } from 'react';
import { Brain } from 'lucide-react';
import Orb from '@/components/Orb';
import { Mark, MarkerText } from '@/components/kokonutui/marker-text';
import { RESEARCH_HERO, EXPLAIN } from '@/content/research';
import { Head, Stage } from '@/platform/Stage';
import { $, $$, ease, eo, isPortrait, lerp, makeFit, prefersReducedMotion, seg, useScene } from '@/platform/engine';
import { CausalGraph } from './CausalGraph';
import { INPUTS, STRONG_INPUT } from './inputs';

/*
 * Data flows into a sealed model (a live orb), which answers: what it
 * predicted. As you scroll its face lifts away, the graph inside draws itself,
 * and the strongest path lights up back to the input that drove it: why it
 * decided.
 */

const BOX = { x: 420, y: 110, w: 400, h: 420 };
/** Graph input nodes in stage coordinates (box + 20px inset + node y). */
const NODE_Y = [70, 150, 230, 310].map((y) => BOX.y + 20 + y);
/**
 * Phone framing, [p, focus x, focus width]: the inputs, then the model as it
 * opens, then its answer, then the whole picture.
 */
const FRAMES: [number, number, number][] = [
  [0, 620, 1240],
  [0.1, 410, 780],
  [0.24, 620, 500],
  [0.56, 620, 500],
  [0.7, 820, 780],
  [0.86, 620, 1240],
];

const frame = (p: number) => {
  let i = 0;
  while (i < FRAMES.length - 2 && p > FRAMES[i + 1][0]) i++;
  const [a, b] = [FRAMES[i], FRAMES[i + 1]];
  const u = ease(seg(p, a[0], b[0]));
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)] as const;
};

export function OpeningChapter() {
  const ref = useRef<HTMLElement>(null);
  const [orbLive, setOrbLive] = useState(true);
  const [marked, setMarked] = useState(false);
  const [still] = useState(prefersReducedMotion);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const face = $('[data-face]', el);
    const edges = $$('[data-edge]', el);
    const strong = $$('[data-strong]', el);
    const nodes = $$('[data-node]', el);
    const chips = $$('[data-chip]', el);
    const lines = $$('[data-in-line]', el);
    const chipLabel = $('[data-chip-label]', el);
    const what = $('[data-what]', el);
    const why = $('[data-why]', el);
    const whyLink = $('[data-why-link]', el);
    const caption = $('[data-caption]', el);
    let live = true;
    let mark = false;

    return {
      layout: () => fit.measure(),
      render(p0) {
        const k = fit.collapse(p0);
        const p = seg(p0, 0.08, 1);
        if (isPortrait()) {
          const [fx, fw] = frame(p);
          fit.place(k, fx, fw);
        } else fit.place(k);

        chips.forEach((c, i) => {
          const v = eo(seg(p, i * 0.025, 0.08 + i * 0.025));
          c.style.opacity = String(v);
          c.style.transform = `translateX(${(1 - v) * -24}px)`;
          c.classList.toggle('on', i === STRONG_INPUT && p > 0.64);
        });
        chipLabel.style.opacity = String(seg(p, 0, 0.08));
        lines.forEach((l, i) => {
          l.style.opacity = String(seg(p, 0.04 + i * 0.025, 0.1 + i * 0.025));
          l.classList.toggle('on', i === STRONG_INPUT && p > 0.64);
        });

        // The face lifts like a lid, from the bottom edge up.
        const lid = ease(seg(p, 0.12, 0.42));
        face.style.clipPath = `inset(0 0 ${lid * 100}% 0 round 22px)`;
        face.style.transform = `translateY(${-lid * 24}px)`;
        const nextLive = lid < 0.98;
        if (nextLive !== live) {
          live = nextLive;
          setOrbLive(nextLive);
        }

        nodes.forEach((n, i) => (n.style.opacity = String(eo(seg(p, 0.22 + i * 0.015, 0.3 + i * 0.015)))));
        edges.forEach((e, i) => e.style.setProperty('--d', String(ease(seg(p, 0.3 + i * 0.025, 0.42 + i * 0.025)))));
        strong.forEach((e) => e.classList.toggle('on', p > 0.64));

        const w = eo(seg(p, 0.7, 0.8));
        why.style.opacity = String(w);
        why.style.transform = `translateX(${(1 - w) * -14}px)`;
        whyLink.style.setProperty('--d', String(ease(seg(p, 0.66, 0.76))));
        what.style.opacity = String(seg(p, 0.06, 0.14) * lerp(1, 0.5, seg(p, 0.7, 0.8)));
        caption.style.opacity = String(seg(p, 0.82, 0.88));
        const nextMark = p > 0.88;
        if (nextMark !== mark) {
          mark = nextMark;
          setMarked(nextMark);
        }
      },
    };
  });

  return (
    <Stage ref={ref} id="top" label="Research" len="320vh" w={1240} h={640} head={<Head {...RESEARCH_HERO} as="h1" size="lg" />}
      overlay={
        <div data-caption className="pointer-events-none absolute inset-x-0 bottom-[6vh] z-[5] px-6 text-center text-[clamp(1.1rem,1.9vw,1.65rem)] font-medium leading-snug tracking-[-0.02em] text-ink" style={{ opacity: 0 }}>
          <MarkerText show={marked} as="p">
            Understanding <Mark type="highlight" color="rgba(37,99,235,0.2)">why a model decided</Mark>, not only what it predicted.
          </MarkerText>
        </div>
      }
    >
      <svg className="absolute inset-0" width="1240" height="640" viewBox="0 0 1240 640" aria-hidden="true">
        {/* Data flowing into the model */}
        {NODE_Y.map((y) => (
          <path key={y} data-in-line className="rs-flow" d={`M 236 ${y} H ${BOX.x}`} stroke="rgba(9,11,16,0.3)" strokeWidth="1.5" strokeDasharray="3 7" style={{ opacity: 0 }} />
        ))}
        {/* Model output */}
        <path d={`M ${BOX.x + BOX.w} ${BOX.y + 220} H 930`} stroke="rgba(9,11,16,0.45)" strokeWidth="1.5" />
        {/* From the strongest path to "why" */}
        <path data-why-link d={`M ${BOX.x + 200} ${BOX.y + 130} C 800 ${BOX.y + 60}, 860 ${BOX.y + 60}, 930 ${BOX.y + 84}`} pathLength={1} fill="none" stroke="#2563EB" strokeWidth="1.8" style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 0))' }} />
      </svg>

      {/* Inputs */}
      <p data-chip-label className="absolute left-[60px] top-[150px] font-mono text-[11px] uppercase tracking-[0.2em] text-ink/40" style={{ opacity: 0 }}>Data</p>
      {INPUTS.map(({ label, Icon }, i) => (
        <div key={label} data-chip className="rs-chip absolute flex h-[50px] w-[176px] items-center gap-3 rounded-xl border border-black/[0.08] bg-white px-3 text-[14px] font-medium shadow-sm" style={{ left: 60, top: NODE_Y[i] - 25, opacity: 0 }}>
          <span className="rs-chip-ic grid h-8 w-8 place-items-center rounded-lg bg-ink/[0.05] text-ink/70">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {label}
        </div>
      ))}

      {/* The model: the graph inside, the sealed face over it */}
      <div className="absolute rounded-[22px] border border-ink/15 bg-white/80 shadow-[0_40px_80px_-50px_rgba(9,11,16,0.55)]" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}>
        <CausalGraph className="absolute inset-[20px] h-[380px] w-[360px]" />
        <div data-face className="absolute inset-0 overflow-hidden rounded-[22px] border border-cobalt/15 bg-white will-change-transform">
          <Orb
            className="absolute inset-0"
            colors={['#2563EB', '#60A5FA', '#93C5FD']}
            backgroundColor="#FFFFFF"
            size={0.9}
            glow={1.4}
            followCursor={false}
            clickPulse={false}
            paused={!orbLive || still}
          />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-cobalt">
            <span className="grid h-[104px] w-[104px] place-items-center rounded-full border border-cobalt/15 bg-white/70 shadow-[0_18px_40px_-20px_rgba(37,99,235,0.6)] backdrop-blur-md">
              <Brain className="h-14 w-14" strokeWidth={1.4} aria-hidden="true" />
            </span>
            <span className="mt-4 font-mono text-[12px] uppercase tracking-[0.28em] text-ink/55">Model</span>
          </div>
        </div>
      </div>

      {/* Outputs */}
      <div data-what className="absolute left-[940px] top-[306px] rounded-full border border-ink/15 bg-white px-5 py-3 text-[18px] font-medium shadow-sm" style={{ opacity: 0 }}>
        {EXPLAIN.what}
      </div>
      <div data-why className="absolute left-[940px] top-[170px] rounded-full bg-cobalt px-5 py-3 text-[18px] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(37,99,235,0.8)]" style={{ opacity: 0 }}>
        {EXPLAIN.why}
      </div>
    </Stage>
  );
}
