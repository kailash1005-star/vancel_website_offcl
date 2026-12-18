import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Server, Database, ShieldCheck } from 'lucide-react';
import { PILLARS_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const PILLAR_ICONS = [Server, Database, ShieldCheck];
const PILLAR_BACK_IMAGES = [
  '/assets/hero-sovereign-vault.jpg',
  '/assets/hero-data-layers.jpg',
  '/assets/hero-safety-prism.jpg',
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
          end: '+=260%',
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
          duration: 0.25,
          ease: 'power2.inOut',
        },
        0
      );

      // Phase 2: Flip all three cards 180deg in 3D with subtle stagger
      tl.to(
        inners,
        {
          rotateY: 180,
          duration: 0.32,
          stagger: 0.06,
          ease: 'power2.inOut',
        },
        0.22
      );

      // Phase 3: Full back-flip exit (180 -> 360) on further scroll before next section appears
      tl.to(
        inners,
        {
          rotateY: 360,
          rotateX: -16,
          scale: 0.86,
          opacity: 0,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.in',
        },
        0.7
      ).to(
        '.pillars-header-bar',
        {
          y: -24,
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
        },
        0.72
      );
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="pillars"
      ref={sectionRef}
      className="bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(59,130,246,0.18),transparent_70%),linear-gradient(180deg,#1E293B_0%,#293548_100%)] relative"
    >
      {/* Desktop pinned ScrollTrigger stage */}
      <div
        ref={stageRef}
        className="hidden lg:flex min-h-screen flex-col justify-center py-20 max-w-site mx-auto px-10"
      >
        <div className="pillars-header-bar mb-12 flex items-end justify-between gap-8">
          <h2 className="font-display font-semibold tracking-[-0.03em] text-[#F3F4F6] text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.08]">
            {PILLARS_COPY.heading}
          </h2>
          <span className="font-mono text-xs tracking-widest uppercase text-[#788194]">
            Scroll to reveal
          </span>
        </div>

        {/* 3-slice panoramic image -> 3 flipping 3D cards */}
        <div className="grid grid-cols-3 gap-5 [perspective:1600px]">
          {PILLARS_COPY.items.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx] ?? Server;
            const bgPos = idx === 0 ? '0% 50%' : idx === 1 ? '50% 50%' : '100% 50%';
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
                  {/* FRONT FACE: Seamless 1/3 slice of unified panoramic image */}
                  <div
                    className="absolute inset-0 rounded-[inherit] overflow-hidden border border-white/[0.12] [backface-visibility:hidden]"
                    style={{
                      backgroundImage: "url('/assets/pillars-panoramic.jpg')",
                      backgroundSize: '300% 100%',
                      backgroundPosition: bgPos,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />
                    <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                      <span className="font-mono text-xs tracking-widest uppercase text-[#E5E7EB]">
                        {pillar.number} // {pillar.name}
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE: Flipped 180deg revealing full pillar copy */}
                  <article className="absolute inset-0 rounded-2xl border border-white/[0.16] bg-[#080B12] p-8 flex flex-col justify-between overflow-hidden [transform:rotateY(180deg)] [backface-visibility:hidden]">
                    <img
                      src={PILLAR_BACK_IMAGES[idx]}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-lighten"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-[#080B12]/70 to-[#080B12]"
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
        <h2 className="font-display font-semibold tracking-[-0.03em] text-[#F3F4F6] text-[clamp(2rem,4vw,3rem)] leading-[1.08] mb-10">
          {PILLARS_COPY.heading}
        </h2>

        <div className="grid grid-cols-1 gap-6">
          {PILLARS_COPY.items.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx] ?? Server;
            return (
              <article
                key={pillar.id}
                className="relative rounded-2xl border border-white/[0.12] bg-[#080B12] p-7 overflow-hidden"
              >
                <img
                  src={PILLAR_BACK_IMAGES[idx]}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20"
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
