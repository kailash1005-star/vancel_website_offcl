import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLAN_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function PlanSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 70%',
              scrub: true,
              onUpdate: (self) => {
                const idx = Math.min(3, Math.floor(self.progress * 4));
                setActiveStep(idx);
              },
            },
          }
        );
      }

      gsap.fromTo(
        '.plan-step',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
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
      ref={sectionRef}
      className="py-24 md:py-36 bg-[#0C0E14] border-t border-white/[0.08] relative"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div data-parallax="-12" className="max-w-[46ch] mb-16 md:mb-20">
          <h2 className="font-display font-semibold tracking-[-0.03em] text-[#F3F4F6] text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.08]">
            {PLAN_COPY.heading}
          </h2>
        </div>

        {/* Connected progression track (desktop) */}
        <div className="hidden lg:block relative mb-10 h-px bg-white/[0.08]">
          <div
            ref={progressLineRef}
            className="absolute inset-y-0 left-0 w-full bg-cobalt-light origin-left"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {PLAN_COPY.steps.map((step, idx) => {
            const isActive = idx <= activeStep;
            return (
              <article
                key={step.number}
                data-parallax={idx % 2 === 0 ? '-14' : '18'}
                onMouseEnter={() => setActiveStep(idx)}
                className={`plan-step rounded-2xl border p-7 md:p-8 transition-all duration-300 ${
                  isActive
                    ? 'border-cobalt-light/45 bg-[#12151E]'
                    : 'border-white/[0.08] bg-[#06070A]'
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <span
                    className={`font-mono text-sm font-medium transition-colors ${
                      isActive ? 'text-cobalt-light' : 'text-[#788194]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      isActive ? 'bg-cobalt-light' : 'bg-white/15'
                    }`}
                  />
                </div>

                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm md:text-base leading-[1.65] text-[#A1A8B8]">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

