import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { RESEARCH_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ResearchTeaserSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.research-reveal',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.research-parallax-tile').forEach((tile) => {
        const speed = Number(tile.dataset.speed ?? -18);
        gsap.to(tile, {
          yPercent: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="research"
      ref={sectionRef}
      className="relative z-10 py-28 md:py-44 bg-alabaster text-ink rounded-t-[2rem] md:rounded-t-[3rem] -mt-6 md:-mt-10 shadow-[0_-24px_80px_rgba(0,0,0,0.4)] overflow-hidden"
    >
      {/* Floating parallax research artifact tiles (desktop) */}
      <div aria-hidden="true" className="hidden lg:block pointer-events-none">
        {/* Tile 1: Top-left Causal Graph */}
        <div
          data-speed="-22"
          className="research-parallax-tile absolute top-14 left-[6%] w-52 rounded-2xl border border-black/10 bg-white p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)]"
        >
          <div className="font-mono text-[10px] text-[#6B7280] mb-2">CAUSAL GRAPH</div>
          <svg viewBox="0 0 160 64" className="w-full h-auto" fill="none">
            <path d="M16 16 C60 16, 60 44, 100 32" stroke="#2563EB" strokeWidth="1.5" />
            <path d="M16 48 C60 48, 60 32, 100 32" stroke="#9CA3AF" strokeWidth="1.25" />
            <path d="M100 32 L144 32" stroke="#10B981" strokeWidth="1.5" />
            <circle cx="16" cy="16" r="4" fill="#2563EB" />
            <circle cx="16" cy="48" r="4" fill="#9CA3AF" />
            <circle cx="100" cy="32" r="5" fill="#090B10" />
            <circle cx="144" cy="32" r="5" fill="#10B981" />
          </svg>
        </div>

        {/* Tile 2: Top-right Explainability Matrix */}
        <div
          data-speed="-30"
          className="research-parallax-tile absolute top-20 right-[7%] w-48 rounded-2xl border border-black/10 bg-[#090B10] text-white p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.2)]"
        >
          <div className="font-mono text-[10px] text-[#9CA3AF] mb-2.5">ATTRIBUTION</div>
          <div className="space-y-2">
            <div className="h-1.5 rounded bg-cobalt-light w-4/5" />
            <div className="h-1.5 rounded bg-white/25 w-3/5" />
            <div className="h-1.5 rounded bg-emerald-verified w-2/5" />
          </div>
        </div>

        {/* Tile 3: Bottom-left Boundary Proof */}
        <div
          data-speed="16"
          className="research-parallax-tile absolute bottom-16 left-[9%] w-48 rounded-2xl border border-black/10 bg-white p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)]"
        >
          <div className="font-mono text-[10px] text-[#6B7280] mb-1.5">MODEL RISK</div>
          <div className="flex items-center justify-between text-xs font-medium text-ink">
            <span>Decision trace</span>
            <span className="font-mono text-[10px] text-emerald-verified">VERIFIED</span>
          </div>
        </div>

        {/* Tile 4: Bottom-right Causal Node */}
        <div
          data-speed="24"
          className="research-parallax-tile absolute bottom-20 right-[8%] w-52 rounded-2xl border border-black/10 bg-white p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)]"
        >
          <div className="font-mono text-[10px] text-[#6B7280] mb-2">INVESTMENT ML</div>
          <div className="grid grid-cols-4 gap-1.5">
            <div className="h-5 rounded bg-cobalt/20" />
            <div className="h-5 rounded bg-cobalt/40" />
            <div className="h-5 rounded bg-cobalt/80" />
            <div className="h-5 rounded bg-emerald-verified/50" />
          </div>
        </div>
      </div>

      {/* Centered editorial core */}
      <div className="relative z-10 max-w-site mx-auto px-6 md:px-10 text-center flex flex-col items-center">
        <h2 className="research-reveal font-display font-semibold tracking-[-0.035em] text-ink text-[clamp(2.25rem,4.8vw,4.25rem)] leading-[1.04] max-w-[18ch]">
          {RESEARCH_COPY.heading}
        </h2>

        <p className="research-reveal mt-7 text-base md:text-lg leading-[1.7] text-[#4B5563] max-w-[50ch]">
          {RESEARCH_COPY.body}
        </p>

        <div className="research-reveal mt-10">
          <a
            href="#research"
            className="group inline-flex items-center gap-2.5 rounded-md bg-ink px-6 py-3.5 text-sm md:text-base font-medium text-white transition-all duration-300 hover:bg-cobalt"
          >
            <span>{RESEARCH_COPY.linkLabel}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
