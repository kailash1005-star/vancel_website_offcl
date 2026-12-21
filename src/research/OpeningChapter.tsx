import { useRef } from 'react';
import { RESEARCH_HERO, EXPLAIN } from '@/content/research';
import { Head, Stage } from '@/platform/Stage';
import { $, $$, ease, eo, lerp, makeFit, seg, useScene } from '@/platform/engine';
import { CausalGraph } from './CausalGraph';

/*
 * A sealed "model" box gives an answer: what it predicted. As you scroll its
 * front face lifts away, the graph inside draws itself, and the strongest path
 * lights up: why it decided.
 */

const BOX = { x: 400, y: 120, w: 400, h: 420 };

export function OpeningChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const face = $('[data-face]', el);
    const edges = $$('[data-edge]', el);
    const strong = $$('[data-strong]', el);
    const nodes = $$('[data-node]', el);
    const inputs = $$('[data-in-line]', el);
    const what = $('[data-what]', el);
    const why = $('[data-why]', el);
    const whyLink = $('[data-why-link]', el);
    const caption = $('[data-caption]', el);

    return {
      layout: () => fit.measure(),
      render(p0) {
        fit.place(fit.collapse(p0));
        const p = seg(p0, 0.08, 1);

        inputs.forEach((l, i) => (l.style.opacity = String(seg(p, i * 0.02, 0.08 + i * 0.02))));
        what.style.opacity = String(seg(p, 0.02, 0.1));

        // The front face lifts like a lid, from the bottom edge up.
        const lid = ease(seg(p, 0.12, 0.42));
        face.style.clipPath = `inset(0 0 ${lid * 100}% 0 round 22px)`;
        face.style.transform = `translateY(${-lid * 24}px)`;

        nodes.forEach((n, i) => (n.style.opacity = String(eo(seg(p, 0.22 + i * 0.015, 0.3 + i * 0.015)))));
        edges.forEach((e, i) => e.style.setProperty('--d', String(ease(seg(p, 0.3 + i * 0.025, 0.42 + i * 0.025)))));
        strong.forEach((e) => e.classList.toggle('on', p > 0.64));

        const w = eo(seg(p, 0.7, 0.8));
        why.style.opacity = String(w);
        why.style.transform = `translateX(${(1 - w) * -14}px)`;
        whyLink.style.setProperty('--d', String(ease(seg(p, 0.66, 0.76))));
        what.style.opacity = String(seg(p, 0.02, 0.1) * lerp(1, 0.45, seg(p, 0.7, 0.8)));
        caption.style.opacity = String(seg(p, 0.84, 0.92));
      },
    };
  });

  return (
    <Stage ref={ref} id="top" label="Research" len="320vh" w={1200} h={660} head={<Head {...RESEARCH_HERO} as="h1" size="lg" />}>
      <svg className="absolute inset-0" width="1200" height="660" viewBox="0 0 1200 660" aria-hidden="true">
        {/* Data flowing into the model */}
        {[190, 270, 350, 430].map((y) => (
          <path key={y} data-in-line className="rs-flow" d={`M 120 ${y} H ${BOX.x}`} stroke="rgba(9,11,16,0.3)" strokeWidth="1.5" strokeDasharray="3 7" style={{ opacity: 0 }} />
        ))}
        {/* Model output */}
        <path d={`M ${BOX.x + BOX.w} 330 H 900`} stroke="rgba(9,11,16,0.45)" strokeWidth="1.5" />
        {/* Link from the strongest path to "why" */}
        <path data-why-link d={`M ${BOX.x + 200} 250 C 760 180, 820 180, 900 196`} pathLength={1} fill="none" stroke="#2563EB" strokeWidth="1.8" style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 0))' }} />
      </svg>

      {/* The model: the graph inside, the sealed face over it */}
      <div className="absolute rounded-[22px] border border-ink/15 bg-white/70 shadow-[0_40px_80px_-50px_rgba(9,11,16,0.55)]" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}>
        <CausalGraph className="absolute inset-[20px] h-[380px] w-[360px]" />
        <div data-face className="absolute inset-0 flex flex-col items-center justify-center rounded-[22px] bg-ink text-white will-change-transform">
          <span className="font-mono text-[12px] uppercase tracking-[0.28em] text-white/45">Model</span>
          <span className="mt-4 grid h-16 w-16 place-items-center rounded-2xl border border-white/15">
            <span className="h-3 w-3 rounded-full bg-cobalt shadow-[0_0_18px_#2563EB]" />
          </span>
        </div>
      </div>

      {/* Outputs */}
      <div data-what className="absolute left-[910px] top-[306px] rounded-full border border-ink/15 bg-white px-5 py-3 text-[18px] font-medium shadow-sm" style={{ opacity: 0 }}>
        {EXPLAIN.what}
      </div>
      <div data-why className="absolute left-[910px] top-[172px] rounded-full bg-cobalt px-5 py-3 text-[18px] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(37,99,235,0.8)]" style={{ opacity: 0 }}>
        {EXPLAIN.why}
      </div>

      <p data-caption className="absolute inset-x-0 bottom-[20px] text-center text-[24px] font-medium tracking-[-0.02em] text-ink" style={{ opacity: 0 }}>
        {EXPLAIN.line}
      </p>
    </Stage>
  );
}
