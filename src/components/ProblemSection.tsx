import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROBLEM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const WALKTHROUGH_BEATS = [
  {
    index: '01',
    title: PROBLEM_COPY.items[0].title,
    description: PROBLEM_COPY.items[0].description,
    diagramLabel: 'PROTOTYPE  ──✕  SECURITY REVIEW  ┄┄  PRODUCTION',
  },
  {
    index: '02',
    title: PROBLEM_COPY.items[1].title,
    description: PROBLEM_COPY.items[1].description,
    diagramLabel: 'SILOED SOURCES  ──✕  UNVERIFIED RECORDS  ┄┄  MODEL ACCURACY',
  },
  {
    index: '03',
    title: PROBLEM_COPY.items[2].title,
    description: PROBLEM_COPY.items[2].description,
    diagramLabel: 'ENTERPRISE PROMPT  ──→  EXTERNAL CLOUD  ──→  PER-TOKEN METER',
  },
  {
    index: 'STAKES',
    title: PROBLEM_COPY.stakes,
    description: '',
    diagramLabel: 'SPEED WITHOUT CONTROL  =  EXPOSURE',
  },
] as const;

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const beats = gsap.utils.toArray<HTMLElement>('.walkthrough-beat');

      // Initial state: Beat 0 visible, Beats 1..3 waiting below
      beats.forEach((beat, i) => {
        gsap.set(beat, {
          yPercent: i === 0 ? 0 : 28,
          opacity: i === 0 ? 1 : 0,
          pointerEvents: i === 0 ? 'auto' : 'none',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=155%',
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(3, Math.floor(self.progress * 3.99));
            setActiveBeat(idx);
          },
        },
      });

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0.1 },
          { scaleX: 1, duration: 1, ease: 'none' },
          0
        );
      }

      // Sequential walkthrough transitions between the 4 beats
      beats.forEach((beat, i) => {
        if (i === 0) return;
        const prev = beats[i - 1];
        const pos = (i - 1) * 0.32 + 0.12;

        tl.to(
          prev,
          {
            yPercent: -24,
            opacity: 0,
            duration: 0.18,
            ease: 'power2.in',
          },
          pos
        ).fromTo(
          beat,
          { yPercent: 24, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.2,
            ease: 'power2.out',
          },
          pos + 0.1
        );
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="bg-[linear-gradient(180deg,#F4F7FB_0%,#EBF0F7_100%)] text-[#0F172A] border-y border-slate-300/80 overflow-hidden"
    >
      {/* Desktop: Pinned 360Labs-Inspired Guided Scroll Walkthrough */}
      <div
        ref={stageRef}
        className="hidden lg:flex min-h-screen flex-col justify-center max-w-site mx-auto px-10 pt-28 pb-16"
      >
        {/* Top walkthrough progress rail */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs tracking-widest uppercase text-cobalt font-semibold">
              03 // The Problem — Guided Walkthrough
            </span>
            <span className="font-mono text-xs tracking-widest text-slate-600">
              {WALKTHROUGH_BEATS[activeBeat]?.index} / STAKES
            </span>
          </div>
          <div className="h-[2px] w-full bg-slate-300 relative overflow-hidden">
            <div
              ref={progressBarRef}
              className="absolute inset-y-0 left-0 w-full bg-cobalt origin-left"
            />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-14 items-center">
          {/* Left pinned anchor: Opener + Step indicators */}
          <div className="col-span-6 flex flex-col justify-between">
            <h2 className="font-display font-semibold tracking-[-0.04em] text-[#0F172A] text-[clamp(2.3rem,4.1vw,3.75rem)] leading-[1.03] max-w-[18ch]">
              The AI your teams want is the AI your{' '}
              <span className="font-serif italic font-normal text-cobalt tracking-[-0.01em]">
                compliance team
              </span>{' '}
              cannot approve.
            </h2>
            <span className="sr-only">{PROBLEM_COPY.heading}</span>

            <p className="mt-7 text-lg leading-[1.68] text-slate-700 border-l-2 border-cobalt pl-6 max-w-[46ch]">
              {PROBLEM_COPY.body}
            </p>

            {/* Stepper index */}
            <div className="mt-10 flex items-center gap-6">
              {WALKTHROUGH_BEATS.map((b, idx) => (
                <div
                  key={b.index}
                  className={`font-mono text-xs tracking-widest transition-colors duration-300 ${
                    activeBeat === idx ? 'text-cobalt font-semibold' : 'text-slate-400'
                  }`}
                >
                  {b.index}
                </div>
              ))}
            </div>
          </div>

          {/* Right walkthrough stage: 4 sequential editorial beats */}
          <div className="col-span-6 relative min-h-[340px] flex items-center border-l border-slate-300 pl-14">
            {WALKTHROUGH_BEATS.map((beat, idx) => {
              const isStakes = idx === 3;
              return (
                <div
                  key={beat.index}
                  className="walkthrough-beat absolute inset-y-0 left-14 right-0 flex flex-col justify-center"
                >
                  <span className="font-mono text-xs tracking-widest uppercase text-cobalt font-semibold">
                    {isStakes ? 'THE STAKES' : `BLOCKER ${beat.index}`}
                  </span>

                  <h3
                    className={`mt-4 font-display font-semibold tracking-[-0.035em] text-[#0F172A] leading-[1.08] ${
                      isStakes
                        ? 'text-[clamp(1.85rem,3vw,2.65rem)]'
                        : 'text-[clamp(2.25rem,3.6vw,3.25rem)]'
                    }`}
                  >
                    {beat.title}
                  </h3>

                  {beat.description && (
                    <p className="mt-5 text-xl leading-[1.6] text-slate-700 max-w-[38ch]">
                      {beat.description}
                    </p>
                  )}

                  <div className="mt-10 pt-5 border-t border-slate-300 font-mono text-xs tracking-wider text-slate-600">
                    {beat.diagramLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile / Reduced-motion clean vertical typographic ledger */}
      <div className="lg:hidden py-24 px-6 max-w-site mx-auto space-y-12">
        <div>
          <span className="block font-mono text-xs tracking-widest uppercase text-cobalt font-semibold mb-4">
            03 // The Problem
          </span>
          <h2 className="font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2rem,6vw,2.75rem)] leading-[1.06]">
            {PROBLEM_COPY.heading}
          </h2>
          <p className="mt-5 text-base leading-[1.65] text-slate-700 border-l-2 border-cobalt pl-4">
            {PROBLEM_COPY.body}
          </p>
        </div>

        <div className="divide-y divide-slate-300 border-y border-slate-300">
          {PROBLEM_COPY.items.map((item, idx) => (
            <article key={item.title} className="py-7">
              <span className="font-mono text-xs text-cobalt font-semibold">0{idx + 1}</span>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-base text-slate-700">{item.description}</p>
            </article>
          ))}
        </div>

        <p className="font-display text-xl font-semibold text-[#0F172A] leading-[1.3]">
          {PROBLEM_COPY.stakes}
        </p>
      </div>
    </section>
  );
}
