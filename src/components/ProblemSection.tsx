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
      const getScrollWidth = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);

      const horizTl = gsap.timeline({
        scrollTrigger: {
          trigger: trackWrapRef.current,
          start: 'top top',
          end: () => `+=${getScrollWidth() + 400}`,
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

      // Subtle 3D rotateY tilt on each horizontal panel as it crosses the viewport
      gsap.utils.toArray<HTMLElement>('.problem-h-panel').forEach((panel) => {
        gsap.fromTo(
          panel,
          { rotateY: 8, scale: 0.96 },
          {
            rotateY: -4,
            scale: 1,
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
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const [stuckPilots, dataNotTrusted, rentedIntelligence] = PROBLEM_COPY.items;

  return (
    <section
      ref={sectionRef}
      className="bg-[radial-gradient(ellipse_75%_50%_at_80%_15%,rgba(37,99,235,0.18),transparent_65%),linear-gradient(180deg,#162033_0%,#1E293B_100%)] relative overflow-hidden"
    >
      {/* Desktop: Pinned 3D Horizontal Scroll Track */}
      <div
        ref={trackWrapRef}
        className="hidden lg:flex min-h-screen flex-col justify-center overflow-hidden [perspective:1600px]"
      >
        <div className="max-w-site mx-auto w-full px-10 mb-6 flex items-center justify-between">
          <span className="font-mono text-xs tracking-widest uppercase text-cobalt-soft">
            The Problem // Scroll horizontally →
          </span>
          <span className="font-mono text-xs tracking-widest text-slate-300">
            01 — 03
          </span>
        </div>

        <div
          ref={trackRef}
          className="flex items-stretch gap-10 pl-10 pr-24 w-max will-change-transform"
        >
          {/* PANEL 1: Editorial Opener */}
          <div className="problem-h-panel w-[78vw] max-w-[1040px] shrink-0 rounded-3xl border border-white/[0.14] bg-[#0F172A]/85 p-14 flex flex-col justify-between min-h-[460px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)]">
            <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.03] max-w-[20ch]">
              {PROBLEM_COPY.heading}
            </h2>
            <p className="text-xl leading-[1.65] text-slate-200 border-l-2 border-cobalt-light pl-6 max-w-[54ch]">
              {PROBLEM_COPY.body}
            </p>
          </div>

          {/* PANEL 2: Stuck pilots + Data you cannot trust */}
          <div className="problem-h-panel w-[82vw] max-w-[1120px] shrink-0 grid grid-cols-12 gap-8 min-h-[460px]">
            <article className="col-span-7 relative rounded-3xl border border-white/[0.14] bg-[#0F172A] p-10 flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)]">
              <img
                src="/assets/plan-deploy.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-lighten"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/85 to-[#0F172A]/60" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs tracking-widest text-cobalt-soft">01 // BLOCKER</span>
                  <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-white">
                    {stuckPilots.title}
                  </h3>
                  <p className="mt-3 text-lg text-slate-200 max-w-[40ch]">
                    {stuckPilots.description}
                  </p>
                </div>
                <span className="shrink-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#1E293B]/90 text-cobalt-light">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </span>
              </div>

              <div
                aria-hidden="true"
                className="relative z-10 rounded-xl border border-white/[0.1] bg-[#090E1A]/90 p-5 flex items-center justify-between gap-4 text-xs font-mono"
              >
                <span className="text-slate-200">Prototype</span>
                <div className="h-px flex-1 bg-white/15" />
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-400/40 bg-amber-500/15 text-amber-200">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Security review</span>
                </div>
                <div className="h-px flex-1 border-t border-dashed border-white/20" />
                <span className="text-slate-400">Production</span>
              </div>
            </article>

            <article className="col-span-5 relative rounded-3xl border border-white/[0.14] bg-[#131D31] p-10 flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)]">
              <img
                src="/assets/hero-data-layers.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-lighten"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131D31] via-[#131D31]/85 to-[#131D31]/65" />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs tracking-widest text-cobalt-soft">02 // FOUNDATION</span>
                    <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-white">
                      {dataNotTrusted.title}
                    </h3>
                  </div>
                  <span className="shrink-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#1E293B]/90 text-slate-200">
                    <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-lg text-slate-200 leading-[1.6]">
                  {dataNotTrusted.description}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="relative z-10 rounded-xl border border-white/[0.1] bg-[#0B1120]/90 p-5 space-y-2.5"
              >
                <div className="flex justify-between text-[11px] font-mono text-slate-300">
                  <span>SILOED SOURCES</span>
                  <span className="text-amber-300">UNREADY</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {['bg-slate-600/60', 'bg-slate-700/60', 'bg-cobalt-light/50', 'bg-slate-600/60'].map(
                    (cls, i) => (
                      <div key={i} className={`h-2.5 rounded-sm ${cls}`} />
                    )
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* PANEL 3: Rented intelligence + Stakes statement */}
          <div className="problem-h-panel w-[78vw] max-w-[1040px] shrink-0 flex flex-col justify-between gap-8 min-h-[460px]">
            <article className="rounded-3xl border border-white/[0.14] bg-[#0F172A] p-11 grid grid-cols-12 gap-8 items-center shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)]">
              <div className="col-span-7">
                <span className="font-mono text-xs tracking-widest text-cobalt-soft">03 // EXPOSURE</span>
                <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-white">
                  {rentedIntelligence.title}
                </h3>
                <p className="mt-3 text-lg text-slate-200">{rentedIntelligence.description}</p>
              </div>
              <div
                aria-hidden="true"
                className="col-span-5 rounded-xl border border-white/[0.12] bg-[#162033] p-6 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-slate-300">INTERNAL PROMPT</div>
                  <div className="text-sm font-semibold text-white">Enterprise query</div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-cobalt-soft" />
                <div className="text-right">
                  <div className="text-xs font-mono text-slate-300">EXTERNAL API</div>
                  <div className="text-sm font-semibold text-amber-200">Metered per token</div>
                </div>
              </div>
            </article>

            <div className="rounded-3xl border border-cobalt-light/35 bg-[linear-gradient(135deg,#0F172A_0%,#172554_60%,#1E293B_100%)] p-11 flex-1 flex items-center shadow-[0_24px_70px_-20px_rgba(37,99,235,0.28)]">
              <p className="font-display text-[clamp(1.75rem,3vw,2.65rem)] font-semibold tracking-[-0.03em] leading-[1.16] text-white">
                {PROBLEM_COPY.stakes}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Reduced-motion clean vertical layout */}
      <div className="lg:hidden py-24 px-6 max-w-site mx-auto space-y-10">
        <div>
          <h2 className="font-display font-semibold tracking-[-0.035em] text-white text-[clamp(2rem,6vw,2.75rem)] leading-[1.06]">
            {PROBLEM_COPY.heading}
          </h2>
          <p className="mt-5 text-base leading-[1.65] text-slate-200 border-l-2 border-cobalt-light pl-4">
            {PROBLEM_COPY.body}
          </p>
        </div>

        <div className="space-y-6">
          {PROBLEM_COPY.items.map((item, idx) => (
            <article
              key={item.title}
              className="rounded-2xl border border-white/[0.14] bg-[#0F172A] p-7"
            >
              <span className="font-mono text-xs text-cobalt-soft">0{idx + 1}</span>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-base text-slate-200">{item.description}</p>
            </article>
          ))}
        </div>

        <div className="rounded-2xl border border-cobalt-light/30 bg-[#172554]/60 p-7">
          <p className="font-display text-xl font-semibold text-white leading-[1.3]">
            {PROBLEM_COPY.stakes}
          </p>
        </div>
      </div>
    </section>
  );
}
