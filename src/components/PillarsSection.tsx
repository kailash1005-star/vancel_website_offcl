import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Server, Database, ShieldCheck } from 'lucide-react';
import { PILLARS_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const PILLAR_ICONS = [Server, Database, ShieldCheck];
const PILLAR_IMAGES = [
  '/assets/plan-deploy.jpg',
  '/assets/plan-prepare.jpg',
  '/assets/plan-govern.jpg',
];

export function PillarsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.flip-card-wrap');
      const inners = gsap.utils.toArray<HTMLElement>('.flip-card-inner');

      // Start as one unified seamless image (outer cards pulled inward to close gap)
      gsap.set(cards[0], { x: 20, borderRadius: 0 });
      gsap.set(cards[1], { x: 0, borderRadius: 0 });
      gsap.set(cards[2], { x: -20, borderRadius: 0 });
      gsap.set(inners, { rotateY: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: '+=180%',
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
        },
      });

      // Phase 1: Split one unified image into three separate cards
      tl.to(
        cards,
        {
          x: 0,
          borderRadius: '18px',
          duration: 0.35,
          ease: 'power2.inOut',
        },
        0
      );

      // Phase 2: Flip all three cards 180deg in 3D with subtle stagger, then hold to read
      tl.to(
        inners,
        {
          rotateY: 180,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.inOut',
        },
        0.3
      ).to({}, { duration: 0.3 });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="pillars"
      ref={sectionRef}
      className="bg-[linear-gradient(180deg,#F1F5F9_0%,#E2E8F0_100%)] text-[#0F172A] border-y border-slate-300/80 relative"
    >
      {/* Desktop pinned ScrollTrigger stage */}
      <div
        ref={stageRef}
        className="hidden lg:flex min-h-screen flex-col justify-center pt-28 pb-16 max-w-site mx-auto px-10"
      >
        <div className="pillars-header-bar mb-12 flex items-end justify-between gap-8">
          <h2 className="font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.08]">
            {PILLARS_COPY.heading}
          </h2>
          <span className="font-mono text-xs tracking-widest uppercase text-slate-600">
            Scroll to reveal
          </span>
        </div>

        {/* 3 stuck-together photo panels -> split -> 3 flipping 3D cards (100% same effect) */}
        <div className="grid grid-cols-3 gap-5 [perspective:1600px]">
          {PILLARS_COPY.items.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx] ?? Server;
            const cornerClass =
              idx === 0
                ? 'rounded-l-2xl'
                : idx === 2
                  ? 'rounded-r-2xl'
                  : '';

            return (
              <div
                key={pillar.id}
                className={`flip-card-wrap h-[460px] overflow-visible ${cornerClass}`}
              >
                <div className="flip-card-inner relative w-full h-full [transform-style:preserve-3d]">
                  {/* FRONT FACE: Content-relevant real-world photograph */}
                  <div className="absolute inset-0 rounded-[inherit] overflow-hidden border border-slate-300/80 bg-[#0F172A] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.28)] [backface-visibility:hidden]">
                    <img
                      src={PILLAR_IMAGES[idx]}
                      alt={pillar.name}
                      className="w-full h-full object-cover brightness-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/15 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                      <span className="font-mono text-xs tracking-widest uppercase text-white">
                        {pillar.number} // {pillar.name}
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE: Flipped 180deg revealing full pillar copy */}
                  <article className="absolute inset-0 rounded-2xl border border-slate-300 bg-[#0F172A] p-8 flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_-18px_rgba(15,23,42,0.3)] [transform:rotateY(180deg)] [backface-visibility:hidden]">
                    <img
                      src={PILLAR_IMAGES[idx]}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-lighten"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0F172A]/45 via-[#0F172A]/80 to-[#0F172A]"
                    />

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="font-mono text-xs tracking-widest uppercase text-cobalt-soft">
                        {pillar.number} — {pillar.name}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-cobalt-light">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="relative z-10 my-auto">
                      <h3 className="font-display text-2xl xl:text-[1.75rem] font-semibold tracking-[-0.025em] text-[#F3F4F6] leading-[1.15]">
                        {pillar.headline}
                      </h3>
                      <p className="mt-4 text-sm xl:text-base leading-[1.65] text-[#C4CAD6]">
                        {pillar.description}
                      </p>
                    </div>

                    <div className="relative z-10 pt-5 border-t border-white/[0.1]">
                      <a
                        href={`#${pillar.id}`}
                        className="group inline-flex items-center gap-2 text-sm font-medium text-[#F3F4F6] hover:text-cobalt-light transition-colors"
                      >
                        <span>{pillar.linkLabel}</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile / Reduced-motion accessible layout */}
      <div className="lg:hidden py-20 px-6 max-w-site mx-auto">
        <h2 className="font-display font-semibold tracking-[-0.03em] text-[#0F172A] text-[clamp(2rem,4vw,3rem)] leading-[1.08] mb-10">
          {PILLARS_COPY.heading}
        </h2>

        <div className="grid grid-cols-1 gap-6">
          {PILLARS_COPY.items.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx] ?? Server;
            return (
              <article
                key={pillar.id}
                className="relative rounded-2xl border border-slate-300 bg-[#0F172A] p-7 overflow-hidden"
              >
                <img
                  src={PILLAR_IMAGES[idx]}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs tracking-widest uppercase text-cobalt-soft">
                      {pillar.number} — {pillar.name}
                    </span>
                    <Icon className="w-4 h-4 text-cobalt-light" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                    {pillar.headline}
                  </h3>
                  <p className="mt-3 text-base leading-[1.6] text-[#C4CAD6]">{pillar.description}</p>
                  <a
                    href={`#${pillar.id}`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#F3F4F6]"
                  >
                    <span>{pillar.linkLabel}</span>
                    <ArrowRight className="w-4 h-4 text-cobalt-light" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
