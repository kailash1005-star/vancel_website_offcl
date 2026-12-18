import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, AlertTriangle, ArrowUpRight, ShieldAlert } from 'lucide-react';
import { PROBLEM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !trackWrapRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const track = trackRef.current!;
      const getScrollWidth = () => Math.max(0, track.scrollWidth - window.innerWidth + 100);

      const horizTl = gsap.timeline({
        scrollTrigger: {
          trigger: trackWrapRef.current,
          start: 'top top',
          end: () => `+=${getScrollWidth() + 420}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      horizTl.to(track, {
        x: () => -getScrollWidth(),
        ease: 'none',
      });

      // Multi-speed internal parallax & 3D tilt inside horizontal track
      gsap.utils.toArray<HTMLElement>('.problem-h-panel').forEach((panel) => {
        gsap.fromTo(
          panel,
          { rotateY: 6, y: 12 },
          {
            rotateY: -4,
            y: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              containerAnimation: horizTl,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.problem-inner-shift').forEach((el) => {
        gsap.fromTo(
          el,
          { x: 40 },
          {
            x: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              containerAnimation: horizTl,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const [stuckPilots, dataNotTrusted, rentedIntelligence] = PROBLEM_COPY.items;

  return (
    <section
      ref={sectionRef}
      className="bg-[radial-gradient(ellipse_75%_50%_at_80%_15%,rgba(37,99,235,0.08),transparent_65%),linear-gradient(180deg,#EEF2F8_0%,#E2E8F0_100%)] text-[#0F172A] relative overflow-hidden border-b border-slate-300/80"
    >
      {/* Desktop: Open Editorial Pinned 3D Horizontal Track (no heavy dark boxes) */}
      <div
        ref={trackWrapRef}
        className="hidden lg:flex min-h-screen flex-col justify-center overflow-hidden [perspective:1600px]"
      >
        <div className="max-w-site mx-auto w-full px-10 mb-8 flex items-center justify-between border-b border-slate-300/80 pb-4">
          <span className="font-mono text-xs tracking-widest uppercase text-cobalt font-semibold">
            The Problem // Scroll horizontally →
          </span>
          <span className="font-mono text-xs tracking-widest text-slate-600">01 — 03</span>
        </div>

        <div
          ref={trackRef}
          className="flex items-stretch gap-20 pl-10 pr-28 w-max will-change-transform"
        >
          {/* PANEL 1: Open Oversized Editorial Opener */}
          <div className="problem-h-panel w-[76vw] max-w-[1020px] shrink-0 flex flex-col justify-between py-6 min-h-[440px]">
            <h2 className="font-display font-semibold tracking-[-0.04em] text-[#0F172A] text-[clamp(2.75rem,5vw,4.65rem)] leading-[1.01] max-w-[19ch]">
              The AI your teams want is the AI your{' '}
              <span className="font-serif italic font-normal text-cobalt">
                compliance team
              </span>{' '}
              cannot approve.
            </h2>
            <span className="sr-only">{PROBLEM_COPY.heading}</span>

            <p className="problem-inner-shift text-xl md:text-2xl leading-[1.6] text-slate-700 border-l-2 border-cobalt pl-7 max-w-[54ch] mt-10">
              {PROBLEM_COPY.body}
            </p>
          </div>

          {/* PANEL 2: Open Editorial Columns for Stuck Pilots & Data You Cannot Trust */}
          <div className="problem-h-panel w-[80vw] max-w-[1080px] shrink-0 grid grid-cols-12 gap-14 py-6 min-h-[440px] border-l border-slate-300 pl-14">
            <article className="col-span-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-300 pb-4 mb-6">
                  <span className="font-mono text-xs tracking-widest text-cobalt font-semibold">
                    01 // BLOCKER
                  </span>
                  <Lock className="w-5 h-5 text-cobalt" aria-hidden="true" />
                </div>
                <h3 className="font-display text-3xl xl:text-4xl font-semibold tracking-[-0.03em] text-[#0F172A]">
                  {stuckPilots.title}
                </h3>
                <p className="mt-4 text-lg xl:text-xl text-slate-700 leading-[1.6] max-w-[38ch]">
                  {stuckPilots.description}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="problem-inner-shift mt-10 border-t border-slate-300 pt-6 flex items-center justify-between gap-4 text-xs font-mono"
              >
                <span className="text-slate-800 font-medium">Prototype</span>
                <div className="h-px flex-1 bg-slate-400" />
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-amber-600/30 bg-amber-500/10 text-amber-800 font-medium">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Security review</span>
                </div>
                <div className="h-px flex-1 border-t border-dashed border-slate-400" />
                <span className="text-slate-500">Production</span>
              </div>
            </article>

            <article className="col-span-6 flex flex-col justify-between border-l border-slate-300 pl-12">
              <div>
                <div className="flex items-center justify-between border-b border-slate-300 pb-4 mb-6">
                  <span className="font-mono text-xs tracking-widest text-cobalt font-semibold">
                    02 // FOUNDATION
                  </span>
                  <AlertTriangle className="w-5 h-5 text-slate-700" aria-hidden="true" />
                </div>
                <h3 className="font-display text-3xl xl:text-4xl font-semibold tracking-[-0.03em] text-[#0F172A]">
                  {dataNotTrusted.title}
                </h3>
                <p className="mt-4 text-lg xl:text-xl text-slate-700 leading-[1.6]">
                  {dataNotTrusted.description}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="problem-inner-shift mt-10 border-t border-slate-300 pt-6 space-y-3"
              >
                <div className="flex justify-between text-[11px] font-mono text-slate-600">
                  <span>SILOED SOURCES</span>
                  <span className="text-amber-700 font-semibold">UNREADY</span>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {['bg-slate-400', 'bg-slate-300', 'bg-cobalt/60', 'bg-slate-400'].map(
                    (cls, i) => (
                      <div key={i} className={`h-2 rounded-full ${cls}`} />
                    )
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* PANEL 3: Rented Intelligence + Stakes Open Architectural Spread */}
          <div className="problem-h-panel w-[76vw] max-w-[1020px] shrink-0 flex flex-col justify-between py-6 min-h-[440px] border-l border-slate-300 pl-14">
            <article className="grid grid-cols-12 gap-8 items-center border-b border-slate-300 pb-10">
              <div className="col-span-7">
                <span className="font-mono text-xs tracking-widest text-cobalt font-semibold">
                  03 // EXPOSURE
                </span>
                <h3 className="mt-2 font-display text-3xl xl:text-4xl font-semibold tracking-[-0.03em] text-[#0F172A]">
                  {rentedIntelligence.title}
                </h3>
                <p className="mt-3 text-lg xl:text-xl text-slate-700">
                  {rentedIntelligence.description}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="problem-inner-shift col-span-5 flex items-center justify-between gap-4 border-l border-slate-300 pl-8 py-2"
              >
                <div>
                  <div className="text-xs font-mono text-slate-500">INTERNAL PROMPT</div>
                  <div className="text-sm font-semibold text-[#0F172A]">Enterprise query</div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-cobalt shrink-0" />
                <div className="text-right">
                  <div className="text-xs font-mono text-slate-500">EXTERNAL API</div>
                  <div className="text-sm font-semibold text-amber-800">Metered per token</div>
                </div>
              </div>
            </article>

            <div className="pt-8 flex-1 flex items-center">
              <p className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold tracking-[-0.035em] leading-[1.12] text-[#0F172A]">
                {PROBLEM_COPY.stakes}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Reduced-motion clean vertical layout */}
      <div className="lg:hidden py-24 px-6 max-w-site mx-auto space-y-10">
        <div>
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
