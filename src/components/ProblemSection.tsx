import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROBLEM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !gridRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const tiles = gsap.utils.toArray<HTMLElement>('.chess-tile');

      // Each cube enters from a different off-screen direction in 1:1 sync with scroll
      const entryDirections = [
        { x: '-95vw', y: '-35vh' },
        { x: '0vw', y: '-75vh' },
        { x: '95vw', y: '-30vh' },
        { x: '-95vw', y: '35vh' },
        { x: '-35vw', y: '75vh' },
        { x: '35vw', y: '75vh' },
        { x: '95vw', y: '35vh' },
      ];

      tiles.forEach((tile, i) => {
        const dir = entryDirections[i % entryDirections.length];
        gsap.fromTo(
          tile,
          { x: dir.x, y: dir.y },
          {
            x: 0,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 98%',
              end: 'top 20%',
              scrub: true,
            },
          }
        );
      });

      // Late exit fade only after scrolling well past the assembled grid
      gsap.fromTo(
        gridRef.current,
        { opacity: 1 },
        {
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'bottom 35%',
            end: 'bottom 5%',
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const [stuckPilots, dataNotTrusted, rentedIntelligence] = PROBLEM_COPY.items;

  return (
    <section
      ref={sectionRef}
      className="bg-[#E8EEF6] text-[#0F172A] relative overflow-hidden border-y border-slate-300/80 py-24 md:py-32"
    >
      {/* Desktop: Directional Off-Screen Chessboard Assemble */}
      <div className="hidden lg:flex flex-col justify-center max-w-site mx-auto px-10">
        <div className="mb-8 flex items-center justify-between">
          <span className="font-mono text-xs tracking-widest uppercase text-cobalt font-semibold">
            03 // The Problem
          </span>
          <span className="font-mono text-xs tracking-widest text-slate-600">
            Hover any square to inspect
          </span>
        </div>

        {/* 4-column x 2-row Architectural Chessboard */}
        <div ref={gridRef} className="grid grid-cols-4 gap-3.5">
          {/* TILE 0 (Col 1-2, Row 1): Dark Slate Opener */}
          <div className="chess-tile col-span-2 rounded-2xl bg-[#0F172A] text-white p-9 flex flex-col justify-between min-h-[270px] border border-white/10 shadow-xl">
            <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(1.75rem,2.7vw,2.45rem)] leading-[1.08]">
              {PROBLEM_COPY.heading}
            </h2>
            <p className="mt-4 text-sm xl:text-base leading-[1.6] text-slate-200 max-w-[54ch]">
              {PROBLEM_COPY.body}
            </p>
          </div>

          {/* TILE 1 (Col 3, Row 1): Crisp White — Stuck pilots */}
          <article className="chess-tile col-span-1 rounded-2xl bg-white text-[#0F172A] p-7 flex flex-col justify-between min-h-[270px] border border-slate-300 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-cobalt">
            <span className="font-mono text-xs font-semibold text-cobalt">01</span>

            <div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {stuckPilots.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.55] text-slate-700">
                {stuckPilots.description}
              </p>
            </div>
          </article>

          {/* TILE 2 (Col 4, Row 1): Dark Visual Square — On-premise infrastructure */}
          <div className="chess-tile col-span-1 relative rounded-2xl overflow-hidden bg-[#1E293B] min-h-[270px] border border-white/15 shadow-xl transition-transform duration-300 hover:-translate-y-1">
            <img
              src="/assets/plan-deploy.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover brightness-125 opacity-85 transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-5 font-mono text-[11px] tracking-widest uppercase text-slate-200">
              Stalled Gate
            </span>
          </div>

          {/* TILE 3 (Col 1, Row 2): Crisp Visual Square — Data layers */}
          <div className="chess-tile col-span-1 relative rounded-2xl overflow-hidden bg-[#1E293B] min-h-[260px] border border-slate-300 shadow-lg transition-transform duration-300 hover:-translate-y-1">
            <img
              src="/assets/hero-data-layers.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover brightness-125 opacity-90 transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-5 font-mono text-[11px] tracking-widest uppercase text-slate-200">
              Siloed Data
            </span>
          </div>

          {/* TILE 4 (Col 2, Row 2): Dark Slate — Data you cannot trust */}
          <article className="chess-tile col-span-1 rounded-2xl bg-[#1E293B] text-white p-7 flex flex-col justify-between min-h-[260px] border border-white/15 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-light">
            <span className="font-mono text-xs font-semibold text-cobalt-soft">02</span>

            <div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
                {dataNotTrusted.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.55] text-slate-200">
                {dataNotTrusted.description}
              </p>
            </div>
          </article>

          {/* TILE 5 (Col 3, Row 2): Crisp White — Rented intelligence */}
          <article className="chess-tile col-span-1 rounded-2xl bg-white text-[#0F172A] p-7 flex flex-col justify-between min-h-[260px] border border-slate-300 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-cobalt">
            <span className="font-mono text-xs font-semibold text-cobalt">03</span>

            <div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {rentedIntelligence.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.55] text-slate-700">
                {rentedIntelligence.description}
              </p>
            </div>
          </article>

          {/* TILE 6 (Col 4, Row 2): Sovereign Cobalt — Stakes Line */}
          <div className="chess-tile col-span-1 rounded-2xl bg-[linear-gradient(135deg,#1D4ED8_0%,#1E3A8A_100%)] text-white p-7 flex flex-col justify-between min-h-[260px] border border-cobalt-light/40 shadow-xl transition-transform duration-300 hover:-translate-y-1">
            <span className="font-mono text-[11px] tracking-widest uppercase text-blue-200">
              The Stakes
            </span>
            <p className="font-display text-lg xl:text-xl font-semibold tracking-[-0.02em] leading-[1.28] text-white">
              {PROBLEM_COPY.stakes}
            </p>
          </div>
        </div>
      </div>

      {/* Mobile / Reduced-motion Chessboard Stack */}
      <div className="lg:hidden py-12 px-6 max-w-site mx-auto space-y-5">
        <div className="rounded-2xl bg-[#0F172A] text-white p-7">
          <h2 className="font-display font-semibold tracking-[-0.03em] text-2xl leading-[1.1]">
            {PROBLEM_COPY.heading}
          </h2>
          <p className="mt-4 text-base text-slate-200">{PROBLEM_COPY.body}</p>
        </div>

        {PROBLEM_COPY.items.map((item, idx) => (
          <article
            key={item.title}
            className={`rounded-2xl p-7 border ${
              idx % 2 === 0
                ? 'bg-white text-[#0F172A] border-slate-300'
                : 'bg-[#1E293B] text-white border-white/15'
            }`}
          >
            <span className="font-mono text-xs text-cobalt-light">0{idx + 1}</span>
            <h3 className="mt-2 font-display text-2xl font-semibold">{item.title}</h3>
            <p className={`mt-2 text-base ${idx % 2 === 0 ? 'text-slate-700' : 'text-slate-200'}`}>
              {item.description}
            </p>
          </article>
        ))}

        <div className="rounded-2xl bg-cobalt text-white p-7">
          <p className="font-display text-xl font-semibold leading-[1.3]">{PROBLEM_COPY.stakes}</p>
        </div>
      </div>
    </section>
  );
}
