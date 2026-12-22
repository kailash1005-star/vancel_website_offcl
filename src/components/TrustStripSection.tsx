import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { TRUST_STRIP_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const SECTOR_IMAGES = [
  '/assets/sector-banking.jpg',
  '/assets/sector-healthcare.jpg',
  '/assets/sector-public.jpg',
  '/assets/sector-energy.jpg',
] as const;

export function TrustStripSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const [activeSector, setActiveSector] = useState<number>(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !headingRef.current) return;
    const ctx = gsap.context(() => {
      // The statement rises in (no sideways drift, so it is never clipped on small screens)
      gsap.from(headingRef.current, {
        y: 36,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', once: true },
      });

      gsap.fromTo(
        '.trust-photo-panel',
        { y: 28, opacity: 0.4 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: '.trust-strip-gallery',
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="trust"
      ref={sectionRef}
      aria-label="Regulated industries"
      className="relative py-20 md:py-28 bg-[#0F172A] text-white overflow-hidden"
    >
      <div className="relative z-10 max-w-site mx-auto px-6 md:px-10">
        {/* Kinetic scrolling display statement */}
        <div className="mb-10 md:mb-14">
          <p
            ref={headingRef}
            className="font-display text-[clamp(1.9rem,5.2vw,3.4rem)] font-semibold tracking-[-0.035em] text-white leading-[1.08] max-w-[24ch]"
          >
            {TRUST_STRIP_COPY.label}
          </p>
        </div>

        {/* Option A: Interactive Expanding Image Strip on desktop, clean stacked photos on mobile */}
        <div className="trust-strip-gallery flex flex-col lg:flex-row items-stretch gap-3.5 lg:h-[380px]">
          {TRUST_STRIP_COPY.industries.map((industry, idx) => {
            const isExpanded = activeSector === idx;
            return (
              <article
                key={industry}
                onMouseEnter={() => setActiveSector(idx)}
                onClick={() => setActiveSector(idx)}
                className={`trust-photo-panel group relative rounded-2xl overflow-hidden border border-white/15 bg-[#0B1120] min-h-[220px] lg:min-h-0 transition-all duration-700 ease-expo cursor-pointer ${
                  isExpanded ? 'lg:flex-[2.2]' : 'lg:flex-[0.85]'
                }`}
              >
                <img
                  src={SECTOR_IMAGES[idx]}
                  alt={industry}
                  loading="lazy"
                  className={`w-full h-full object-cover transition-all duration-700 ${
                    isExpanded
                      ? 'scale-105 opacity-95 brightness-105'
                      : 'scale-100 opacity-75 lg:grayscale-[35%]'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 md:p-7 flex items-end justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs tracking-widest text-cobalt-soft">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-1 font-display text-lg xl:text-xl font-semibold text-white leading-tight">
                      {industry}
                    </h3>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 text-cobalt-soft transition-opacity duration-300 shrink-0 ${
                      isExpanded ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
