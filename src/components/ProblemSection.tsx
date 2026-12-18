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
      const slots = [
        { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 40 },
        { x: 16, y: -14, scale: 0.96, opacity: 0.96, zIndex: 30 },
        { x: 32, y: -28, scale: 0.92, opacity: 0.9, zIndex: 20 },
        { x: 48, y: -42, scale: 0.88, opacity: 0.84, zIndex: 10 },
      ];

      // Initial state: all 4 cards stacked one behind another in order
      beats.forEach((beat, i) => {
        const slot = slots[i] ?? slots[3];
        gsap.set(beat, {
          x: slot.x,
          y: slot.y,
          scale: slot.scale,
          opacity: slot.opacity,
          zIndex: slot.zIndex,
          rotate: 0,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=180%',
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < 0.23 ? 0 : p < 0.55 ? 1 : p < 0.86 ? 2 : 3;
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

      // Shuffle step 0 -> 1 -> 2 -> 3: front card peels out to the side and tucks behind
      const shuffleStarts = [0.14, 0.46, 0.78];
      shuffleStarts.forEach((startAt, step) => {
        const frontIdx = step;
        const midAt = startAt + 0.08;
        const endAt = startAt + 0.16;

        // Current front card slides out to the side, drops behind, and tucks into slot 3
        tl.to(
          beats[frontIdx],
          {
            x: 115,
            y: 8,
            rotate: 3,
            scale: 0.96,
            duration: 0.08,
            ease: 'power2.in',
          },
          startAt
        )
          .set(beats[frontIdx], { zIndex: 5 }, midAt)
          .to(
            beats[frontIdx],
            {
              x: slots[3].x,
              y: slots[3].y,
              rotate: 0,
              scale: slots[3].scale,
              opacity: slots[3].opacity,
              zIndex: slots[3].zIndex,
              duration: 0.08,
              ease: 'power2.out',
            },
            midAt
          );

        // Remaining cards step forward one position in the stack
        for (let offset = 1; offset <= 3; offset++) {
          const cardIdx = (frontIdx + offset) % 4;
          const targetSlot = slots[offset - 1];
          // Wrapped cards stay behind; advancing cards move forward
          const isAdvancing = cardIdx > frontIdx;
          const slotIndex = isAdvancing ? offset - 1 : 3 - (frontIdx - cardIdx);
          const target = slots[slotIndex] ?? targetSlot;

          tl.to(
            beats[cardIdx],
            {
              x: target.x,
              y: target.y,
              scale: target.scale,
              opacity: target.opacity,
              zIndex: target.zIndex,
              duration: 0.14,
              ease: 'power2.inOut',
            },
            startAt + 0.02
          );
        }

        // Ensure endAt aligns cleanly
        void endAt;
      });
      tl.to({}, { duration: 0.06 }, 0.94);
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
              03 // The Problem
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

          {/* Right stacked deck stage: cards stacked one behind another, shuffling to front on scroll */}
          <div className="col-span-6 relative h-[380px] xl:h-[400px]">
            <div className="relative w-full h-full pr-12 pt-10">
              {WALKTHROUGH_BEATS.map((beat, idx) => {
                const isStakes = idx === 3;
                const cardTheme =
                  idx === 0
                    ? 'bg-white border-slate-200/90 text-[#0F172A] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.1)]'
                    : idx === 1
                      ? 'bg-[#F8FAFC] border-cobalt/25 text-[#0F172A] shadow-[0_24px_60px_-18px_rgba(37,99,235,0.1)]'
                      : idx === 2
                        ? 'bg-[#EAF0F8] border-slate-300/90 text-[#0F172A] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.1)]'
                        : 'bg-[#0F172A] border-slate-800 text-white shadow-[0_28px_70px_-18px_rgba(15,23,42,0.34)]';
                return (
                  <div
                    key={beat.index}
                    className={`walkthrough-beat absolute top-10 bottom-0 left-0 right-12 rounded-2xl border p-8 xl:p-9 flex flex-col justify-between will-change-transform ${cardTheme}`}
                  >
                  <div>
                    <span
                      className={`font-mono text-xs tracking-widest uppercase font-semibold ${
                        isStakes ? 'text-cobalt-soft' : 'text-cobalt'
                      }`}
                    >
                      {isStakes ? 'THE STAKES' : `BLOCKER ${beat.index}`}
                    </span>

                    <h3
                      className={`mt-4 font-display font-semibold tracking-[-0.035em] leading-[1.08] ${
                        isStakes
                          ? 'text-[clamp(1.75rem,2.75vw,2.4rem)] text-white'
                          : 'text-[clamp(2.15rem,3.4vw,3rem)] text-[#0F172A]'
                      }`}
                    >
                      {beat.title}
                    </h3>

                    {beat.description && (
                      <p className="mt-4 text-lg xl:text-xl leading-[1.6] text-slate-600 max-w-[38ch]">
                        {beat.description}
                      </p>
                    )}
                  </div>

                  <div
                    className={`pt-5 border-t font-mono text-xs tracking-wider ${
                      isStakes
                        ? 'border-white/15 text-slate-300'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    {beat.diagramLabel}
                  </div>
                  </div>
                );
              })}
            </div>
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
