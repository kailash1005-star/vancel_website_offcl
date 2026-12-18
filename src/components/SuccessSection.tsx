import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { SUCCESS_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function SuccessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.success-row').forEach((row, idx) => {
        const fromX = idx % 2 === 0 ? -40 : 40;
        gsap.fromTo(
          row,
          { x: fromX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: row,
              start: 'top 92%',
              end: 'top 58%',
              scrub: 0.5,
            },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative py-28 md:py-40 bg-[radial-gradient(circle_at_85%_15%,rgba(59,130,246,0.16),transparent_50%),linear-gradient(180deg,#162033_0%,#1E293B_100%)] text-white overflow-x-clip"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(2.25rem,4.2vw,3.75rem)] leading-[1.04]">
              {SUCCESS_COPY.heading}
            </h2>
          </div>

          <div className="lg:col-span-7 divide-y divide-white/[0.14] border-y border-white/[0.14]">
            {SUCCESS_COPY.outcomes.map((outcome, idx) => (
              <div
                key={outcome}
                className="success-row group py-8 md:py-10 flex items-start gap-5 md:gap-7 transition-colors"
              >
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#0F172A] text-cobalt-soft transition-colors group-hover:border-cobalt-light group-hover:bg-cobalt group-hover:text-white">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex-1 flex items-baseline justify-between gap-4">
                  <p className="font-display text-xl md:text-2xl font-medium tracking-[-0.02em] text-slate-100 leading-[1.3]">
                    {outcome}
                  </p>
                  <span className="hidden sm:inline font-mono text-xs text-slate-300">
                    0{idx + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

