import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLAN_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ScrollStack, { ScrollStackItem } from './reactbits/ScrollStack';

gsap.registerPlugin(ScrollTrigger);

const PLAN_MEDIA = [
  {
    image: '/assets/plan-assess-scan.jpg',
    alt: 'A beam of light scanning an enterprise system, representing an assessment of data, infrastructure and risk',
    position: '65% center',
  },
  {
    image: '/assets/hero-data-layers.jpg',
    alt: 'Stacked glass data layers representing cleaned, structured data',
    position: '75% center',
  },
  {
    image: '/assets/pillars-panoramic.jpg',
    alt: 'On-premise server racks inside an enterprise data centre',
    position: 'center 35%',
  },
  {
    image: '/assets/research-safety-lens.jpg',
    alt: 'Precision optics splitting a beam of light, representing explainability and oversight',
    position: 'center',
  },
] as const;

export function PlanSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [typedCount, setTypedCount] = useState<number>(PLAN_COPY.heading.length);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setTypedCount(PLAN_COPY.heading.length);
      return;
    }
    const ctx = gsap.context(() => {
      const totalChars = PLAN_COPY.heading.length;
      setTypedCount(0);
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 85%',
        end: 'top 25%',
        scrub: true,
        onUpdate: (self) => {
          setTypedCount(Math.round(self.progress * totalChars));
        },
      });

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

    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="py-28 md:py-40 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(37,99,235,0.08),transparent_65%),linear-gradient(180deg,#E8EDF5_0%,#F8FAFC_100%)] text-[#0F172A] border-t border-slate-300/80 relative"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div className="w-full mb-14 md:mb-16">
          <h2 className="font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.35rem,4.7vw,4.15rem)] leading-[1.06]">
            <span aria-hidden="true" className="block">
              {Array.from(PLAN_COPY.heading).map((ch, idx) => {
                const isVisible = idx < typedCount;
                const isCursor =
                  !reducedMotion &&
                  typedCount > 0 &&
                  typedCount < PLAN_COPY.heading.length &&
                  idx === typedCount - 1;
                return (
                  <span
                    key={idx}
                    className={`relative ${isVisible ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {ch}
                    {isCursor && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-[2px] top-[0.08em] bottom-[0.08em] w-[3px] bg-cobalt animate-pulse"
                      />
                    )}
                  </span>
                );
              })}
            </span>
            <span className="sr-only">{PLAN_COPY.heading}</span>
          </h2>
        </div>

        {/* Stepper: nodes fill as you scroll */}
        <div className="hidden lg:block relative mb-12">
          <div className="absolute left-0 right-0 top-[11px] h-[2px] bg-slate-300">
            <div ref={progressLineRef} className="absolute inset-y-0 left-0 w-full origin-left bg-cobalt" />
          </div>
          <ol className="relative grid grid-cols-4">
            {PLAN_COPY.steps.map((step, idx) => {
              const reached = idx <= activeStep;
              return (
                <li key={step.number} className="flex flex-col gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                      reached
                        ? 'border-cobalt bg-cobalt shadow-[0_0_0_6px_rgba(37,99,235,0.15)]'
                        : 'border-slate-300 bg-[#F1F5F9]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${reached ? 'bg-white' : 'bg-transparent'}`} />
                  </span>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-500 ${
                      reached ? 'text-cobalt' : 'text-slate-400'
                    }`}
                  >
                    {step.number} · {step.title.replace('.', '')}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Cards pin and stack as you scroll (React Bits Scroll Stack) */}
        <ScrollStack
          useWindowScroll
          smoothScroll={false}
          stackPosition="16%"
          itemDistance={90}
          itemStackDistance={26}
          baseScale={0.86}
          itemScale={0.04}
          dimAmount={0.28}
          holdDistance={140}
          onStackComplete={() => setActiveStep(PLAN_COPY.steps.length - 1)}
        >
          {PLAN_COPY.steps.map((step, idx) => {
            const isActive = idx <= activeStep;
            const media = PLAN_MEDIA[idx];
            return (
              <ScrollStackItem
                key={step.number}
                itemClassName={`group !h-[min(64vh,500px)] !rounded-[28px] !p-0 overflow-hidden bg-[#0F172A] ring-1 ${
                  isActive ? 'ring-cobalt/50' : 'ring-slate-900/10'
                }`}
              >
                <img
                  src={media.image}
                  alt={media.alt}
                  loading="lazy"
                  style={{ objectPosition: media.position }}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.35)_0%,rgba(15,23,42,0.05)_30%,rgba(15,23,42,0.88)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_0%_0%,rgba(37,99,235,0.28),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-7 md:p-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 text-xs font-semibold tracking-[0.18em] text-white backdrop-blur-md">
                      <span className="text-cobalt-soft">{step.number}</span>
                      <span className="h-3 w-px bg-white/25" />
                      <span className="text-white/80">STEP {idx + 1} OF {PLAN_COPY.steps.length}</span>
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-all duration-500 ${
                        isActive ? 'bg-cobalt-light shadow-[0_0_14px_rgba(96,165,250,0.9)]' : 'bg-white/30'
                      }`}
                    />
                  </div>

                  <div>
                    <h3 className="relative inline-block font-display text-3xl font-semibold tracking-[-0.025em] text-white md:text-5xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 max-w-[48ch] text-sm leading-[1.65] text-white/85 md:text-lg">
                      {step.description}
                    </p>
                  </div>
                </div>
              </ScrollStackItem>
            );
          })}
        </ScrollStack>
      </div>
    </section>
  );
}
