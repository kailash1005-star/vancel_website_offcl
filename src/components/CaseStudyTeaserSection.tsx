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
      const slots = gsap.utils.toArray<HTMLElement>('.case-slot');
      if (slots.length === 3) {
        gsap.fromTo(
          slots[0],
          { x: 42, rotateZ: -4, scale: 0.94, opacity: 0.4 },
          {
            x: 0,
            rotateZ: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
        gsap.fromTo(
          slots[1],
          { scale: 0.9, opacity: 0.4 },
          {
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
        gsap.fromTo(
          slots[2],
          { x: -42, rotateZ: 4, scale: 0.94, opacity: 0.4 },
          {
            x: 0,
            rotateZ: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="case-studies"
      ref={sectionRef}
      className="relative py-28 md:py-40 bg-[radial-gradient(ellipse_65%_50%_at_50%_10%,rgba(37,99,235,0.06),transparent_65%),linear-gradient(180deg,#F8FAFC_0%,#EEF2F6_100%)] text-[#0F172A] border-t border-slate-300/70 overflow-hidden"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div data-parallax="-12" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <h2 className="font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.25rem,4.2vw,3.65rem)] leading-[1.05]">
            {CASE_STUDIES_COPY.heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {CASE_STUDIES_COPY.slots.map((slot, idx) => (
            <article
              key={slot.sector}
              data-parallax={idx === 1 ? '-18' : '16'}
              className="case-slot rounded-2xl border border-dashed border-slate-400/70 bg-white/80 p-7 md:p-8 flex flex-col justify-between min-h-[240px] shadow-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F172A]">
                  {slot.sector}
                </span>
                <span className="font-mono text-xs text-slate-600">0{idx + 1}</span>
              </div>

              <div className="pt-10">
                <p className="text-sm font-semibold text-slate-800">{slot.status}</p>
                <p className="mt-1.5 text-sm text-slate-600">{slot.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

