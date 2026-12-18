import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Building2, HeartPulse, Landmark, Factory } from 'lucide-react';
import { TRUST_STRIP_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const INDUSTRY_ICONS = [Landmark, HeartPulse, Building2, Factory];

export function TrustStripSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.trust-chip',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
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
      className="border-y border-white/[0.08] bg-[#0C0E14]/60 py-10 md:py-12"
    >
      <div className="max-w-site mx-auto px-6 md:px-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <p data-parallax="-12" className="text-sm md:text-base font-medium text-[#A1A8B8] shrink-0">
          {TRUST_STRIP_COPY.label}
        </p>

        <ul data-parallax="12" className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-3">
          {TRUST_STRIP_COPY.industries.map((industry, idx) => {
            const Icon = INDUSTRY_ICONS[idx] ?? Building2;
            return (
              <li
                key={industry}
                className="trust-chip group inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#06070A] px-4 py-2.5 text-sm font-medium text-[#E5E7EB] transition-colors duration-300 hover:border-cobalt-light/50 hover:bg-[#12151E]"
              >
                <Icon
                  className="w-4 h-4 text-cobalt-light transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>{industry}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

