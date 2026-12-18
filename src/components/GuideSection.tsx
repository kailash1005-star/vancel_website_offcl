import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { GUIDE_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SpatialGlassStack } from './SpatialGlassStack';

gsap.registerPlugin(ScrollTrigger);

export function GuideSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<'sovereign' | 'external'>('sovereign');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.guide-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="guide"
      ref={sectionRef}
      className="py-24 md:py-36 bg-black border-y border-white/[0.08] relative overflow-hidden"
    >
      <div className="max-w-site mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left storytelling copy */}
        <div data-parallax="-18" className="lg:col-span-5">
          <h2 className="guide-reveal font-display font-semibold tracking-[-0.03em] text-[#F3F4F6] text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.08]">
            {GUIDE_COPY.heading}
          </h2>

          <p className="guide-reveal mt-7 text-base md:text-lg leading-[1.7] text-[#A1A8B8] max-w-[56ch]">
            {GUIDE_COPY.body}
          </p>

          <div className="guide-reveal mt-8 flex flex-wrap items-center gap-6">
            <div
              role="tablist"
              aria-label="Infrastructure comparison"
              className="inline-flex rounded-lg border border-white/[0.12] bg-[#080B12] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'sovereign'}
                onClick={() => setMode('sovereign')}
                className={`px-4 py-2 rounded-md text-xs md:text-sm font-medium transition-all ${
                  mode === 'sovereign'
                    ? 'bg-cobalt text-white shadow-sm'
                    : 'text-[#A1A8B8] hover:text-white'
                }`}
              >
                Your infrastructure
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'external'}
                onClick={() => setMode('external')}
                className={`px-4 py-2 rounded-md text-xs md:text-sm font-medium transition-all ${
                  mode === 'external'
                    ? 'bg-white/10 text-white'
                    : 'text-[#A1A8B8] hover:text-white'
                }`}
              >
                External cloud
              </button>
            </div>

            <a
              href="#research"
              className="group inline-flex items-center gap-2 text-sm md:text-base font-medium text-[#F3F4F6] hover:text-cobalt-light transition-colors"
            >
              <span>{GUIDE_COPY.researchLinkLabel}</span>
              <ArrowRight
                className="w-4 h-4 text-cobalt-light transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Right 3D Isometric Spatial Glass Stack */}
        <div data-parallax="22" className="guide-reveal lg:col-span-7">
          <SpatialGlassStack variant={mode} tiltDirection={mode === 'sovereign' ? 'left' : 'right'} />
        </div>
      </div>
    </section>
  );
}
