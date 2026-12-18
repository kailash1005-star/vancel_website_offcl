import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, AlertTriangle, ArrowUpRight, ShieldAlert } from 'lucide-react';
import { PROBLEM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stakesRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      // Diagonal opposing spread for the asymmetric problem modules
      gsap.fromTo(
        '.problem-diag-left',
        { x: -28, y: 18, opacity: 0.8 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-diag-left',
            start: 'top 92%',
            end: 'top 50%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.problem-diag-right',
        { x: 28, y: -14, opacity: 0.8 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-diag-right',
            start: 'top 92%',
            end: 'top 50%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.problem-expand-band',
        { scaleX: 0.94, opacity: 0.8 },
        {
          scaleX: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-expand-band',
            start: 'top 92%',
            end: 'top 55%',
            scrub: 0.6,
          },
        }
      );

      if (stakesRef.current) {
        gsap.fromTo(
          '.stakes-word',
          { opacity: 0.35 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: stakesRef.current,
              start: 'top 85%',
              end: 'bottom 60%',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const [stuckPilots, dataNotTrusted, rentedIntelligence] = PROBLEM_COPY.items;
  const stakesWords = PROBLEM_COPY.stakes.split(' ');

  return (
    <section
      ref={sectionRef}
      className="py-28 md:py-40 bg-[radial-gradient(ellipse_75%_50%_at_80%_15%,rgba(37,99,235,0.18),transparent_65%),linear-gradient(180deg,#162033_0%,#1E293B_100%)] relative overflow-hidden"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        {/* Editorial opener */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end pb-16 md:pb-20 border-b border-white/[0.14]">
          <div data-parallax="-12" className="lg:col-span-7">
            <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(2.35rem,4.5vw,4rem)] leading-[1.03]">
              {PROBLEM_COPY.heading}
            </h2>
          </div>
          <div data-parallax="12" className="lg:col-span-5">
            <p className="text-lg md:text-xl leading-[1.65] text-slate-200 border-l-2 border-cobalt-light pl-6">
              {PROBLEM_COPY.body}
            </p>
          </div>
        </div>

        {/* Asymmetric 3-part problem architecture */}
        <div className="mt-16 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-7 md:gap-9">
          {/* Problem 1: Stuck pilots (Wide chamfered module with subtle visual backdrop) */}
          <article className="problem-diag-left lg:col-span-7 relative rounded-2xl border border-white/[0.14] bg-[#0F172A] p-8 md:p-11 flex flex-col justify-between gap-10 overflow-hidden shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-cobalt-light/50">
            <img
              src="/assets/plan-deploy.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-lighten"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/85 to-[#0F172A]/60"
            />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs tracking-widest text-cobalt-soft">01 // BLOCKER</span>
                <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-white">
                  {stuckPilots.title}
                </h3>
                <p className="mt-3 text-base md:text-lg text-slate-200 max-w-[44ch]">
                  {stuckPilots.description}
                </p>
              </div>
              <span className="shrink-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#1E293B]/90 text-cobalt-light">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </span>
            </div>

            {/* Security Gate Schematic */}
            <div
              aria-hidden="true"
              className="relative z-10 rounded-xl border border-white/[0.1] bg-[#090E1A]/90 p-5 flex items-center justify-between gap-4 text-xs font-mono"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-cobalt-light" />
                <span className="text-slate-200">Prototype</span>
              </div>
              <div className="h-px flex-1 bg-white/15" />
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-400/40 bg-amber-500/15 text-amber-200">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Security review</span>
              </div>
              <div className="h-px flex-1 border-t border-dashed border-white/20" />
              <span className="text-slate-400">Production</span>
            </div>
          </article>

          {/* Problem 2: Data you cannot trust */}
          <article className="problem-diag-right lg:col-span-5 relative rounded-2xl border border-white/[0.14] bg-[#131D31] p-8 md:p-11 flex flex-col justify-between gap-10 overflow-hidden shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-cobalt-light/50">
            <img
              src="/assets/hero-data-layers.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-lighten"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131D31] via-[#131D31]/85 to-[#131D31]/65"
            />

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs tracking-widest text-cobalt-soft">02 // FOUNDATION</span>
                  <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-white">
                    {dataNotTrusted.title}
                  </h3>
                </div>
                <span className="shrink-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#1E293B]/90 text-slate-200">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-base md:text-lg text-slate-200 leading-[1.6]">
                {dataNotTrusted.description}
              </p>
            </div>

            {/* Fragmented Data Matrix */}
            <div
              aria-hidden="true"
              className="relative z-10 rounded-xl border border-white/[0.1] bg-[#0B1120]/90 p-5 space-y-2.5"
            >
              <div className="flex justify-between text-[11px] font-mono text-slate-300">
                <span>SILOED SOURCES</span>
                <span className="text-amber-300">UNREADY</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  'bg-slate-600/60',
                  'bg-slate-700/60',
                  'bg-cobalt-light/50',
                  'bg-slate-600/60',
                  'bg-slate-700/60',
                  'bg-slate-500/60',
                  'bg-slate-700/60',
                  'bg-cobalt/45',
                ].map((cls, i) => (
                  <div key={i} className={`h-2.5 rounded-sm ${cls}`} />
                ))}
              </div>
            </div>
          </article>

          {/* Problem 3: Rented intelligence (Full-width contrast tension band) */}
          <article className="problem-expand-band lg:col-span-12 rounded-2xl border border-white/[0.14] bg-[#0F172A] p-8 md:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-cobalt-light/50">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs tracking-widest text-cobalt-soft">03 // EXPOSURE</span>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-white">
                {rentedIntelligence.title}
              </h3>
              <p className="mt-3 text-base md:text-lg text-slate-200 max-w-[54ch]">
                {rentedIntelligence.description}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="lg:col-span-5 rounded-xl border border-white/[0.12] bg-[#162033] p-6 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-300">INTERNAL PROMPT</div>
                <div className="text-sm font-semibold text-white">Enterprise query</div>
              </div>
              <div className="flex items-center gap-1.5 text-cobalt-soft">
                <span className="h-px w-10 bg-cobalt-soft" />
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div className="space-y-1 text-right">
                <div className="text-xs font-mono text-slate-300">EXTERNAL API</div>
                <div className="text-sm font-semibold text-amber-200">Metered per token</div>
              </div>
            </div>
          </article>
        </div>

        {/* Stakes band — cohesive Slate-Cobalt architectural statement */}
        <div
          ref={stakesRef}
          className="mt-16 md:mt-20 rounded-2xl border border-cobalt-light/30 bg-[linear-gradient(135deg,#0F172A_0%,#172554_60%,#1E293B_100%)] p-8 md:p-14 shadow-[0_24px_70px_-20px_rgba(37,99,235,0.28)]"
        >
          <p className="font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-white max-w-[34ch]">
            {stakesWords.map((word, idx) => (
              <span key={idx} className="stakes-word inline-block mr-[0.28em]">
                {word}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
