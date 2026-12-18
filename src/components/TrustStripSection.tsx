import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Building2, HeartPulse, Landmark, Factory, ArrowUpRight } from 'lucide-react';
import { TRUST_STRIP_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const INDUSTRY_ICONS = [Landmark, HeartPulse, Building2, Factory];

export function TrustStripSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      // Z-depth 3D emergence into TrustStrip
      gsap.fromTo(
        '.trust-z-stage',
        { scale: 0.88, rotateX: 8, opacity: 0.4, transformOrigin: 'center top' },
        {
          scale: 1,
          rotateX: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 40%',
            scrub: 0.6,
          },
        }
      );

      // Masked curtain entrance for the heading
      gsap.fromTo(
        '.trust-heading-reveal',
        { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 1.0,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );

      // Staggered rigid clip-path rise for the 4 sector modules
      gsap.fromTo(
        '.trust-sector-cell',
        {
          clipPath: 'inset(100% 0% 0% 0%)',
          y: 28,
          opacity: 0,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: '.trust-grid',
            start: 'top 86%',
            once: true,
          },
        }
      );

      // Scroll-scrubbed horizontal drift on the background architectural ticker
      if (tickerRef.current) {
        gsap.fromTo(
          tickerRef.current,
          { xPercent: 4 },
          {
            xPercent: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="trust"
      ref={sectionRef}
      aria-label="Regulated industries"
      className="relative py-24 md:py-32 bg-[linear-gradient(180deg,#E8EDF5_0%,#F1F5F9_100%)] text-[#0F172A] border-y border-slate-300/70 overflow-hidden"
    >
      {/* Subtle scroll-driven architectural typography watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden opacity-[0.045]"
      >
        <div
          ref={tickerRef}
          className="whitespace-nowrap font-display font-bold text-[clamp(4rem,10vw,8.5rem)] tracking-[-0.04em] text-[#0F172A]"
        >
          {TRUST_STRIP_COPY.industries.join(' · ')} · {TRUST_STRIP_COPY.industries.join(' · ')}
        </div>
      </div>

      <div className="trust-z-stage relative z-10 max-w-site mx-auto px-6 md:px-10 [perspective:1400px]">
        {/* Top editorial label */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <p
            data-parallax="-10"
            className="trust-heading-reveal font-display text-3xl md:text-[2.4rem] font-semibold tracking-[-0.03em] text-[#0F172A] max-w-[30ch] leading-[1.12]"
          >
            {TRUST_STRIP_COPY.label}
          </p>
          <span
            aria-hidden="true"
            className="hidden md:inline-block h-px flex-1 max-w-[240px] bg-gradient-to-r from-cobalt/60 to-transparent mb-2"
          />
        </div>

        {/* 4-column architectural sector grid with alternating parallax */}
        <ul className="trust-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-300 divide-y sm:divide-y-0 sm:gap-px bg-slate-300">
          {TRUST_STRIP_COPY.industries.map((industry, idx) => {
            const Icon = INDUSTRY_ICONS[idx] ?? Building2;
            return (
              <li
                key={industry}
                data-parallax={idx % 2 === 0 ? '-10' : '12'}
                className="trust-sector-cell group relative bg-[#F8FAFC] p-7 md:p-8 flex flex-col justify-between min-h-[180px] transition-colors duration-500 hover:bg-white"
              >
                {/* Hover top accent line */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-[2px] bg-cobalt scale-x-0 origin-left transition-transform duration-500 ease-expo group-hover:scale-x-100"
                />

                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-widest text-slate-600 group-hover:text-cobalt transition-colors">
                    0{idx + 1}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-700 transition-all duration-300 group-hover:border-cobalt/40 group-hover:text-cobalt">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="pt-8 flex items-end justify-between gap-3">
                  <span className="font-display text-xl md:text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                    {industry}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-500 opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-cobalt shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
