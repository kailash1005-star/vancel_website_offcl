import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CASE_STUDIES_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function CaseStudyTeaserSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.case-slot',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="case-studies"
      ref={sectionRef}
      className="relative z-10 -mt-6 md:-mt-10 rounded-t-[2rem] md:rounded-t-[3rem] py-24 md:py-36 bg-black border-t border-white/[0.08] shadow-[0_-24px_80px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div data-parallax="-12" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <h2 className="font-display font-semibold tracking-[-0.03em] text-[#F3F4F6] text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08]">
            {CASE_STUDIES_COPY.heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {CASE_STUDIES_COPY.slots.map((slot, idx) => (
            <article
              key={slot.sector}
              data-parallax={idx === 1 ? '-18' : '16'}
              className="case-slot rounded-2xl border border-dashed border-white/[0.14] bg-[#0C0E14]/50 p-7 md:p-8 flex flex-col justify-between min-h-[240px]"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#12151E] px-3 py-1 text-xs font-medium text-[#D1D5DB]">
                  {slot.sector}
                </span>
                <span className="font-mono text-xs text-[#788194]">0{idx + 1}</span>
              </div>

              <div className="pt-10">
                <p className="text-sm font-medium text-[#A1A8B8]">{slot.status}</p>
                <p className="mt-1.5 text-sm text-[#788194]">{slot.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

