import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { RESEARCH_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

// Only imagery tied to the research focus in the content doc: explainability and causality,
// safe deployment in regulated settings (private / on-prem), data quality, and financial services.
const ORBIT_TILES = [
  { image: '/assets/plan-assess.jpg', label: 'Causal explainability' },
  { image: '/assets/sector-banking.jpg', label: 'Financial services' },
  { image: '/assets/plan-deploy.jpg', label: 'Safe deployment' },
  { image: '/assets/research-safety-lens.jpg', label: 'Model inspection' },
  { image: '/assets/hero-data-layers.jpg', label: 'Data quality' },
] as const;

export function ResearchTeaserSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRingRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !orbitRingRef.current) return;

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

      // Continuous smooth circular revolution of the orbital ring
      const ringTween = gsap.to(orbitRingRef.current, {
        rotation: 360,
        duration: 46,
        repeat: -1,
        ease: 'none',
      });

      // Counter-rotate each tile so every photograph stays upright while revolving
      const tileTween = gsap.to('.research-orbit-item', {
        rotation: -360,
        duration: 46,
        repeat: -1,
        ease: 'none',
      });

      // Pause off-screen for performance
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          if (visible) {
            ringTween.play();
            tileTween.play();
          } else {
            ringTween.pause();
            tileTween.pause();
          }
        },
        { threshold: 0.05 }
      );
      if (sectionRef.current) observer.observe(sectionRef.current);

      return () => {
        observer.disconnect();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const count = ORBIT_TILES.length;

  return (
    <section
      id="research"
      ref={sectionRef}
      className="relative py-36 md:py-52 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.08),transparent_60%),linear-gradient(180deg,#E8EEF6_0%,#F8FAFC_100%)] text-[#0F172A] border-t border-slate-300/70 overflow-hidden"
    >
      {/* Revolving 7-image circular orbit behind the centered editorial text (desktop) */}
      <div
        aria-hidden="true"
        className="hidden lg:flex pointer-events-none absolute inset-0 items-center justify-center z-0"
      >
        <div
          ref={orbitRingRef}
          className="relative w-[780px] h-[780px] xl:w-[880px] xl:h-[880px] rounded-full border border-slate-300/50"
        >
          {ORBIT_TILES.map((tile, idx) => {
            const angleRad = (idx / count) * Math.PI * 2 - Math.PI / 2;
            const leftPct = 50 + Math.cos(angleRad) * 46;
            const topPct = 50 + Math.sin(angleRad) * 46;

            return (
              <div
                key={tile.label}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div className="research-orbit-item w-40 h-28 xl:w-44 xl:h-32 rounded-2xl overflow-hidden border border-slate-300/80 bg-[#0F172A] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.28)]">
                  <img
                    src={tile.image}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 font-mono text-[9px] tracking-wider uppercase text-[#E5E7EB]">
                    {tile.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Soft center radial halo so typography remains razor-sharp over the orbit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(244,247,251,0.92)_0%,rgba(244,247,251,0.72)_26%,transparent_54%)]"
      />

      {/* Centered editorial core */}
      <div className="relative z-20 max-w-site mx-auto px-6 md:px-10 text-center flex flex-col items-center">
        <h2 className="research-reveal font-display font-semibold tracking-[-0.04em] text-[#0F172A] text-[clamp(2.65rem,5.4vw,4.75rem)] leading-[1.02] max-w-[18ch]">
          Thinking that goes{' '}
          <span className="font-normal text-cobalt">beyond the pitch.</span>
        </h2>
        <span className="sr-only">{RESEARCH_COPY.heading}</span>

        <p className="research-reveal mt-7 text-lg md:text-xl leading-[1.7] text-slate-700 max-w-[50ch]">
          {RESEARCH_COPY.body}
        </p>

        <div className="research-reveal mt-10">
          <a
            href="/research"
            className="group inline-flex items-center gap-2.5 rounded-md bg-[#0F172A] px-6 py-3.5 text-sm md:text-base font-semibold text-white transition-all duration-300 hover:bg-cobalt"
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
