import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, AlertTriangle, ArrowUpRight, ShieldAlert } from 'lucide-react';
import { PROBLEM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [hoveredTile, setHoveredTile] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const tiles = gsap.utils.toArray<HTMLElement>('.chess-tile');

      // Scatter offsets so the chessboard squares assemble cleanly into place on scroll
      const scatterOffsets = [
        { x: -120, y: -90, rotateX: 28, rotateY: -24, scale: 0.72 },
        { x: 90, y: -110, rotateX: -22, rotateY: 18, scale: 0.75 },
        { x: 140, y: -60, rotateX: 24, rotateY: 28, scale: 0.7 },
        { x: -130, y: 80, rotateX: -26, rotateY: -18, scale: 0.74 },
        { x: -60, y: 120, rotateX: 22, rotateY: 20, scale: 0.72 },
        { x: 80, y: 110, rotateX: -24, rotateY: -22, scale: 0.76 },
        { x: 150, y: 95, rotateX: 26, rotateY: 24, scale: 0.7 },
      ];

      tiles.forEach((tile, i) => {
        const offset = scatterOffsets[i % scatterOffsets.length];
        gsap.set(tile, {
          x: offset.x,
          y: offset.y,
          rotateX: offset.rotateX,
          rotateY: offset.rotateY,
          scale: offset.scale,
          opacity: 0.15,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=150%',
          pin: true,
          pinSpacing: true,
          scrub: 0.75,
          anticipatePin: 1,
        },
      });

      tl.to(tiles, {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        opacity: 1,
        duration: 0.75,
        stagger: {
          amount: 0.35,
          from: 'random',
        },
        ease: 'power3.out',
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const [stuckPilots, dataNotTrusted, rentedIntelligence] = PROBLEM_COPY.items;

  return (
    <section
      ref={sectionRef}
      className="bg-[#E8EEF6] text-[#0F172A] relative overflow-hidden border-y border-slate-300/80"
    >
      {/* Desktop: Pinned Chessboard Square Pattern Assemble Stage */}
      <div
        ref={stageRef}
        className="hidden lg:flex min-h-screen flex-col justify-center py-16 max-w-site mx-auto px-10 [perspective:1600px]"
      >
        <div className="mb-6 flex items-center justify-between">
          <span className="font-mono text-xs tracking-widest uppercase text-cobalt font-semibold">
            03 // The Problem — Interactive Matrix
          </span>
          <span className="font-mono text-xs tracking-widest text-slate-600">
            Hover any square to inspect
          </span>
        </div>

        {/* 4-column x 2-row Architectural Chessboard */}
        <div className="grid grid-cols-4 gap-3 [transform-style:preserve-3d]">
          {/* TILE 0 (Col 1-2, Row 1): Dark Slate Opener */}
          <div
            onMouseEnter={() => setHoveredTile(0)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-2 rounded-2xl bg-[#0F172A] text-white p-9 flex flex-col justify-between min-h-[270px] border border-white/10 shadow-xl transition-all duration-300 ${
              hoveredTile !== null && hoveredTile !== 0 ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(1.75rem,2.7vw,2.45rem)] leading-[1.08]">
              {PROBLEM_COPY.heading}
            </h2>
            <p className="mt-4 text-sm xl:text-base leading-[1.6] text-slate-200 max-w-[54ch]">
              {PROBLEM_COPY.body}
            </p>
          </div>

          {/* TILE 1 (Col 3, Row 1): Crisp White — Stuck pilots */}
          <article
            onMouseEnter={() => setHoveredTile(1)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 rounded-2xl bg-white text-[#0F172A] p-7 flex flex-col justify-between min-h-[270px] border border-slate-300 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-cobalt ${
              hoveredTile !== null && hoveredTile !== 1 ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-cobalt">01</span>
              <Lock className="w-4 h-4 text-cobalt" aria-hidden="true" />
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {stuckPilots.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.55] text-slate-700">
                {stuckPilots.description}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-800 bg-amber-500/15 border border-amber-600/25 rounded-md px-2.5 py-1 w-fit">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Security review</span>
            </div>
          </article>

          {/* TILE 2 (Col 4, Row 1): Dark Visual Square — On-premise infrastructure */}
          <div
            onMouseEnter={() => setHoveredTile(2)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 relative rounded-2xl overflow-hidden bg-[#1E293B] min-h-[270px] border border-white/15 shadow-xl transition-all duration-300 hover:-translate-y-1 ${
              hoveredTile !== null && hoveredTile !== 2 ? 'opacity-80' : 'opacity-100'
            }`}
          >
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
          <div
            onMouseEnter={() => setHoveredTile(3)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 relative rounded-2xl overflow-hidden bg-[#1E293B] min-h-[260px] border border-slate-300 shadow-lg transition-all duration-300 hover:-translate-y-1 ${
              hoveredTile !== null && hoveredTile !== 3 ? 'opacity-80' : 'opacity-100'
            }`}
          >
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
          <article
            onMouseEnter={() => setHoveredTile(4)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 rounded-2xl bg-[#1E293B] text-white p-7 flex flex-col justify-between min-h-[260px] border border-white/15 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-light ${
              hoveredTile !== null && hoveredTile !== 4 ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-cobalt-soft">02</span>
              <AlertTriangle className="w-4 h-4 text-amber-300" aria-hidden="true" />
            </div>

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
          <article
            onMouseEnter={() => setHoveredTile(5)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 rounded-2xl bg-white text-[#0F172A] p-7 flex flex-col justify-between min-h-[260px] border border-slate-300 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-cobalt ${
              hoveredTile !== null && hoveredTile !== 5 ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-cobalt">03</span>
              <ArrowUpRight className="w-4 h-4 text-cobalt" aria-hidden="true" />
            </div>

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
          <div
            onMouseEnter={() => setHoveredTile(6)}
            onMouseLeave={() => setHoveredTile(null)}
            className={`chess-tile col-span-1 rounded-2xl bg-[linear-gradient(135deg,#1D4ED8_0%,#1E3A8A_100%)] text-white p-7 flex flex-col justify-between min-h-[260px] border border-cobalt-light/40 shadow-xl transition-all duration-300 hover:-translate-y-1 ${
              hoveredTile !== null && hoveredTile !== 6 ? 'opacity-80' : 'opacity-100'
            }`}
          >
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
      <div className="lg:hidden py-24 px-6 max-w-site mx-auto space-y-5">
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
