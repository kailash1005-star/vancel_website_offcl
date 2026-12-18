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
      // 3D architectural hinge swing on entry
      gsap.fromTo(
        '.guide-hinge-stage',
        { rotateX: -14, scale: 0.94, transformOrigin: 'center top' },
        {
          rotateX: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 95%',
            end: 'top 40%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.guide-copy-x',
        { x: -32, opacity: 0.35 },
        {
          x: 0,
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
        '.guide-stack-rot',
        { rotateY: -18, rotateX: 8, scale: 0.92 },
        {
          rotateY: 4,
          rotateX: -2,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.7,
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
      className="py-28 md:py-40 bg-[radial-gradient(ellipse_60%_50%_at_25%_50%,rgba(37,99,235,0.08),transparent_70%),linear-gradient(180deg,#F1F5F9_0%,#E2E8F0_100%)] text-[#0F172A] border-y border-slate-300/80 relative overflow-hidden [perspective:1600px]"
    >
      <div className="guide-hinge-stage max-w-site mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left storytelling copy */}
        <div className="guide-copy-x lg:col-span-5">
          <h2 className="guide-reveal font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.25rem,4.4vw,3.85rem)] leading-[1.04]">
            {GUIDE_COPY.heading}
          </h2>

          <p className="guide-reveal mt-7 text-lg md:text-xl leading-[1.65] text-slate-700 max-w-[56ch]">
            {GUIDE_COPY.body}
          </p>

          <div className="guide-reveal mt-8 flex flex-wrap items-center gap-6">
            <div
              role="tablist"
              aria-label="Infrastructure comparison"
              className="inline-flex rounded-lg border border-slate-300 bg-white p-1 shadow-sm"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'sovereign'}
                onClick={() => setMode('sovereign')}
                className={`px-4 py-2 rounded-md text-xs md:text-sm font-medium transition-all ${
                  mode === 'sovereign'
                    ? 'bg-cobalt text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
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
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                External cloud
              </button>
            </div>

            <a
              href="#research"
              className="group inline-flex items-center gap-2 text-sm md:text-base font-semibold text-[#0F172A] hover:text-cobalt transition-colors"
            >
              <span>{GUIDE_COPY.researchLinkLabel}</span>
              <ArrowRight
                className="w-4 h-4 text-cobalt transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Right 3D Isometric Spatial Glass Stack */}
        <div className="guide-stack-rot lg:col-span-7 [perspective:1400px]">
          <SpatialGlassStack variant={mode} tiltDirection={mode === 'sovereign' ? 'left' : 'right'} />
        </div>
      </div>
    </section>
  );
}
