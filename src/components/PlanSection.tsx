import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLAN_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const PLAN_MEDIA = [
  {
    image: '/assets/plan-assess.jpg',
    alt: 'Engineering architecture planning and system review whiteboard',
    // Cut top-right chamfer
    clipPath: 'polygon(0 0, calc(100% - 34px) 0, 100% 34px, 100% 100%, 0 100%)',
    offsetClass: 'lg:mt-0',
    spanClass: 'lg:col-span-6',
    heightClass: 'min-h-[340px] md:min-h-[380px]',
  },
  {
    image: '/assets/plan-prepare.jpg',
    alt: 'Data engineering and pipeline preparation workstation',
    // Octagonal rigid bevel (top-left + bottom-right)
    clipPath:
      'polygon(30px 0, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%, 0 30px)',
    offsetClass: 'lg:mt-14',
    spanClass: 'lg:col-span-6',
    heightClass: 'min-h-[340px] md:min-h-[380px]',
  },
  {
    image: '/assets/plan-deploy.jpg',
    alt: 'Enterprise on-premise data center server racks corridor',
    // Cut bottom-left chamfer
    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 34px 100%, 0 calc(100% - 34px))',
    offsetClass: 'lg:-mt-4',
    spanClass: 'lg:col-span-5',
    heightClass: 'min-h-[320px] md:min-h-[360px]',
  },
  {
    image: '/assets/plan-govern.jpg',
    alt: 'Network operations and AI governance monitoring control room',
    // Cut top-left + bottom-right rigid keystone
    clipPath:
      'polygon(28px 0, 100% 0, 100% calc(100% - 34px), calc(100% - 34px) 100%, 0 100%, 0 28px)',
    offsetClass: 'lg:mt-8',
    spanClass: 'lg:col-span-7',
    heightClass: 'min-h-[320px] md:min-h-[360px]',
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

      gsap.fromTo(
        '.plan-step',
        { x: 42, rotateY: 10, opacity: 0 },
        {
          x: 0,
          rotateY: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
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
      className="py-28 md:py-40 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(37,99,235,0.08),transparent_65%),linear-gradient(180deg,#E8EDF5_0%,#F8FAFC_100%)] text-[#0F172A] border-t border-slate-300/80 relative overflow-hidden"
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

        {/* Connected progression track */}
        <div className="hidden lg:block relative mb-12 h-[2px] bg-slate-300">
          <div
            ref={progressLineRef}
            className="absolute inset-y-0 left-0 w-full bg-cobalt origin-left"
          />
        </div>

        {/* Asymmetric 12-column grid of rigid polygonal architectural shapes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start [perspective:1200px]">
          {PLAN_COPY.steps.map((step, idx) => {
            const isActive = idx <= activeStep;
            const media = PLAN_MEDIA[idx];
            return (
              <article
                key={step.number}
                data-parallax={idx % 2 === 0 ? '-12' : '16'}
                onMouseEnter={() => setActiveStep(idx)}
                style={{ clipPath: media.clipPath }}
                className={`plan-step group relative overflow-hidden bg-[#1E293B] p-8 md:p-10 flex flex-col justify-between transition-all duration-500 ${media.spanClass} ${media.offsetClass} ${media.heightClass}`}
              >
                {/* Step architectural photograph */}
                <img
                  src={media.image}
                  alt={media.alt}
                  loading="lazy"
                  className={`pointer-events-none absolute inset-0 w-full h-full object-cover brightness-125 contrast-105 transition-all duration-700 ${
                    isActive
                      ? 'opacity-85 scale-100'
                      : 'opacity-70 scale-105 group-hover:opacity-85 group-hover:scale-100'
                  }`}
                />

                {/* Mild bottom-weighted slate gradient so imagery stays visible while text stays crisp */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/35 to-transparent"
                />

                {/* Subtle rigid perimeter inner frame */}
                <div
                  aria-hidden="true"
                  style={{ clipPath: media.clipPath }}
                  className={`pointer-events-none absolute inset-0 border transition-colors duration-300 ${
                    isActive ? 'border-cobalt-light/45' : 'border-white/10'
                  }`}
                />

                {/* Top row: index + active indicator */}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className={`font-mono text-sm font-medium tracking-wider transition-colors ${
                      isActive ? 'text-cobalt-soft' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rotate-45 transition-colors ${
                      isActive ? 'bg-cobalt-light' : 'bg-white/20'
                    }`}
                  />
                </div>

                {/* Bottom copy */}
                <div className="relative z-10 pt-16">
                  <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm md:text-base leading-[1.65] text-[#D1D5DB] max-w-[46ch]">
                    {step.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
