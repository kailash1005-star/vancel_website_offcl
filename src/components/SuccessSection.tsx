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
      gsap.fromTo(
        '.success-row',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 -mt-6 md:-mt-10 rounded-t-[2rem] md:rounded-t-[3rem] py-24 md:py-36 bg-alabaster text-ink bg-arch-grid-light shadow-[0_-24px_80px_rgba(0,0,0,0.5)]"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <h2 className="font-display font-semibold tracking-[-0.03em] text-ink text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]">
              {SUCCESS_COPY.heading}
            </h2>
          </div>

          <div className="lg:col-span-7 divide-y divide-black/[0.1] border-y border-black/[0.1]">
            {SUCCESS_COPY.outcomes.map((outcome, idx) => (
              <div
                key={outcome}
                className="success-row group py-7 md:py-9 flex items-start gap-5 md:gap-7 transition-colors"
              >
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/15 bg-white text-cobalt transition-colors group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-white">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex-1 flex items-baseline justify-between gap-4">
                  <p className="font-display text-xl md:text-2xl font-medium tracking-[-0.02em] text-ink leading-[1.3]">
                    {outcome}
                  </p>
                  <span className="hidden sm:inline font-mono text-xs text-[#6B7280]">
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

