import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, AlertTriangle, ArrowUpRight } from 'lucide-react';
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
      // Diagonal opposing spread for the asymmetric problem blocks
      gsap.fromTo(
        '.problem-diag-left',
        { x: -34, y: 24, opacity: 0.75 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-diag-left',
            start: 'top 92%',
            end: 'top 45%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.problem-diag-right',
        { x: 34, y: -16, opacity: 0.75 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-diag-right',
            start: 'top 92%',
            end: 'top 45%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.problem-expand-band',
        { scaleX: 0.92, opacity: 0.75 },
        {
          scaleX: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.problem-expand-band',
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.6,
          },
        }
      );

      if (stakesRef.current) {
        gsap.fromTo(
          '.stakes-word',
          { opacity: 0.18 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: stakesRef.current,
              start: 'top 82%',
              end: 'bottom 58%',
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
      className="py-28 md:py-40 bg-[radial-gradient(ellipse_70%_45%_at_80%_20%,rgba(59,130,246,0.16),transparent_65%),linear-gradient(180deg,#1E293B_0%,#263348_100%)] relative overflow-hidden"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        {/* Editorial opener */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-16 md:pb-20 border-b border-white/[0.14]">
          <div data-parallax="-14" className="lg:col-span-7">
            <h2 className="problem-reveal font-display font-semibold tracking-[-0.035em] text-white text-[clamp(2.25rem,4.4vw,3.9rem)] leading-[1.04]">
              {PROBLEM_COPY.heading}
            </h2>
          </div>
          <div data-parallax="14" className="lg:col-span-5">
            <p className="problem-reveal text-lg md:text-xl leading-[1.65] text-slate-200">
              {PROBLEM_COPY.body}
            </p>
          </div>
        </div>

        {/* Asymmetric 3-part problem composition (NOT identical cards) */}
        <div className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* Problem 1: Wide feature block */}
          <article className="problem-diag-left lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#0C0E14] p-8 md:p-10 flex flex-col justify-between gap-8 transition-colors duration-300 hover:border-white/[0.16]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                  {stuckPilots.title}
                </h3>
                <p className="mt-3 text-base md:text-lg text-[#A1A8B8] max-w-[44ch]">
                  {stuckPilots.description}
                </p>
              </div>
              <span className="shrink-0 flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#12151E] text-[#F3F4F6]">
                <Lock className="w-5 h-5 text-cobalt-light" aria-hidden="true" />
              </span>
            </div>

            {/* Distinct visual: Stalled deployment gate */}
            <div
              aria-hidden="true"
              className="rounded-xl border border-white/[0.06] bg-[#06070A] p-4 md:p-5 flex items-center justify-between gap-4 text-xs font-mono text-[#788194]"
            >
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-emerald-verified" />
                <span className="text-[#D1D5DB]">Prototype</span>
              </div>
              <div className="h-px flex-1 bg-white/10" />
              <div className="px-2.5 py-1 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300">
                Security review
              </div>
              <div className="h-px flex-1 border-t border-dashed border-white/15" />
              <span className="text-[#788194]">Production</span>
            </div>
          </article>

          {/* Problem 2: Tall vertical contrast block */}
          <article className="problem-diag-right lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#12151E]/60 p-8 md:p-10 flex flex-col justify-between gap-8 transition-colors duration-300 hover:border-white/[0.16]">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                  {dataNotTrusted.title}
                </h3>
                <AlertTriangle className="w-5 h-5 text-[#A1A8B8] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-3 text-base md:text-lg text-[#A1A8B8]">
                {dataNotTrusted.description}
              </p>
            </div>

            {/* Distinct visual: Unaligned fragmented records */}
            <div aria-hidden="true" className="grid grid-cols-4 gap-2 pt-2">
              {[
                'bg-white/10',
                'bg-white/5',
                'bg-cobalt/25',
                'bg-white/10',
                'bg-white/5',
                'bg-white/15',
                'bg-white/5',
                'bg-cobalt/15',
              ].map((cls, i) => (
                <div key={i} className={`h-2.5 rounded-sm ${cls}`} />
              ))}
            </div>
          </article>

          {/* Problem 3: Full-width horizontal tension band */}
          <article className="problem-expand-band lg:col-span-12 rounded-2xl border border-white/[0.08] bg-[#0C0E14] p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-colors duration-300 hover:border-white/[0.16]">
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                {rentedIntelligence.title}
              </h3>
              <p className="mt-3 text-base md:text-lg text-[#A1A8B8] max-w-[54ch]">
                {rentedIntelligence.description}
              </p>
            </div>

            {/* Distinct visual: Outbound prompt & token meter */}
            <div
              aria-hidden="true"
              className="lg:col-span-5 rounded-xl border border-white/[0.06] bg-[#06070A] p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#788194]">INTERNAL PROMPT</div>
                <div className="text-sm font-medium text-[#D1D5DB]">Enterprise query</div>
              </div>
              <div className="flex items-center gap-1.5 text-cobalt-light">
                <span className="h-px w-8 bg-cobalt-light/60" />
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div className="space-y-1 text-right">
                <div className="text-xs font-mono text-[#788194]">EXTERNAL API</div>
                <div className="text-sm font-medium text-[#A1A8B8]">Metered per token</div>
              </div>
            </div>
          </article>
        </div>

        {/* Word-by-word scroll-scrubbed stakes sheet */}
        <div
          ref={stakesRef}
          className="mt-14 md:mt-20 rounded-3xl border border-emerald-verified/20 bg-[#0B1F17] p-8 md:p-14"
        >
          <p className="font-display text-[clamp(1.65rem,3.4vw,3rem)] font-medium tracking-[-0.025em] leading-[1.18] text-[#F3F4F6] max-w-[34ch]">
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

