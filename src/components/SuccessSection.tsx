import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { SUCCESS_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function SuccessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const [signedCount, setSignedCount] = useState<number>(SUCCESS_COPY.outcomes.length);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !listRef.current) {
      setSignedCount(SUCCESS_COPY.outcomes.length);
      return;
    }

    const ctx = gsap.context(() => {
      if (railFillRef.current) {
        gsap.fromTo(
          railFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: listRef.current,
              start: 'top 75%',
              end: 'bottom 55%',
              scrub: 0.35,
              onUpdate: (self) => {
                const count = Math.round(self.progress * SUCCESS_COPY.outcomes.length);
                setSignedCount(count);
              },
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const splitPhrase = 'and your people actually use.';
  const hasSplit = SUCCESS_COPY.heading.includes(splitPhrase);
  const leadHeading = hasSplit
    ? SUCCESS_COPY.heading.replace(splitPhrase, '').trimEnd()
    : SUCCESS_COPY.heading;

  return (
    <section
      ref={sectionRef}
      className="relative py-28 md:py-40 bg-[radial-gradient(circle_at_85%_15%,rgba(37,99,235,0.08),transparent_50%),linear-gradient(180deg,#FFFFFF_0%,#F1F5F9_100%)] text-[#0F172A] overflow-x-clip"
    >
      <div className="max-w-site mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <h2 className="font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.25rem,4.2vw,3.75rem)] leading-[1.06]">
              {hasSplit ? (
                <>
                  <span>{leadHeading} </span>
                  <span className="font-serif italic font-normal text-cobalt tracking-[-0.015em]">
                    {splitPhrase}
                  </span>
                </>
              ) : (
                SUCCESS_COPY.heading
              )}
            </h2>
          </div>

          <div ref={listRef} className="lg:col-span-7 relative pl-6 md:pl-9">
            {/* Vertical left sign-off rail */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-3 bottom-3 w-[2px] bg-slate-200 rounded-full overflow-hidden"
            >
              <div
                ref={railFillRef}
                className="w-full h-full bg-cobalt origin-top"
              />
            </div>

            <div className="border-t border-slate-200">
              {SUCCESS_COPY.outcomes.map((outcome, idx) => {
                const isSigned = idx < signedCount;
                return (
                  <div
                    key={outcome}
                    className="success-row relative py-8 md:py-10 flex items-start gap-5 md:gap-7"
                  >
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                        isSigned
                          ? 'border-cobalt bg-cobalt text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] scale-100'
                          : 'border-slate-300 bg-white text-slate-400 scale-95'
                      }`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>

                    <div className="flex-1 flex items-baseline justify-between gap-6">
                      <p
                        className={`font-display text-[22px] md:text-[26px] font-semibold tracking-[-0.025em] leading-[1.24] transition-opacity duration-500 ${
                          isSigned ? 'text-[#0F172A] opacity-100' : 'text-[#0F172A] opacity-35'
                        }`}
                      >
                        {outcome}
                      </p>
                      <span
                        className={`font-mono text-sm md:text-base font-medium tabular-nums shrink-0 transition-colors duration-500 ${
                          isSigned ? 'text-cobalt' : 'text-slate-400'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Base hairline + sweeping active cobalt hairline */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-px bg-slate-200"
                    >
                      <div
                        className={`h-full bg-cobalt/45 origin-left transition-transform duration-500 ease-out ${
                          isSigned ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

