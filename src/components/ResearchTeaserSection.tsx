import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { RESEARCH_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const RESEARCH_TILES = [
  {
    image: '/assets/plan-assess.jpg',
    label: 'Causal explainability',
    speedY: '-22',
    speedX: '-18',
    positionClass: 'top-12 left-[5%] w-52 h-36',
  },
  {
    image: '/assets/hero-data-layers.jpg',
    label: 'Data readiness',
    speedY: '-28',
    speedX: '18',
    positionClass: 'top-16 right-[6%] w-48 h-40',
  },
  {
    image: '/assets/research-safety-lens.jpg',
    label: 'Model inspection',
    speedY: '16',
    speedX: '-16',
    positionClass: 'bottom-14 left-[8%] w-48 h-40',
  },
  {
    image: '/assets/plan-govern.jpg',
    label: 'Governance & risk',
    speedY: '24',
    speedX: '16',
    positionClass: 'bottom-16 right-[7%] w-52 h-36',
  },
] as const;

export function ResearchTeaserSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.research-reveal',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.research-parallax-tile').forEach((tile) => {
        const speedY = Number(tile.dataset.speed ?? -18);
        const speedX = Number(tile.dataset.speedx ?? 0);
        gsap.to(tile, {
          yPercent: speedY,
          xPercent: speedX,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="research"
      ref={sectionRef}
      className="relative py-32 md:py-48 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.08),transparent_60%),linear-gradient(180deg,#E8EEF6_0%,#F8FAFC_100%)] text-[#0F172A] border-t border-slate-300/70 overflow-hidden"
    >
      {/* Floating parallax research photographic mosaic (desktop) */}
      <div aria-hidden="true" className="hidden lg:block pointer-events-none">
        {RESEARCH_TILES.map((tile) => (
          <div
            key={tile.label}
            data-speed={tile.speedY}
            data-speedx={tile.speedX}
            className={`research-parallax-tile absolute rounded-2xl overflow-hidden border border-slate-300/80 bg-[#0F172A] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] ${tile.positionClass}`}
          >
            <img
              src={tile.image}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <span className="absolute bottom-3 left-3.5 font-mono text-[10px] tracking-wider uppercase text-[#E5E7EB]">
              {tile.label}
            </span>
          </div>
        ))}
      </div>

      {/* Centered editorial core */}
      <div className="relative z-10 max-w-site mx-auto px-6 md:px-10 text-center flex flex-col items-center">
        <h2 className="research-reveal font-display font-semibold tracking-[-0.04em] text-[#0F172A] text-[clamp(2.65rem,5.4vw,4.75rem)] leading-[1.02] max-w-[18ch]">
          Thinking that goes{' '}
          <span className="font-serif italic font-normal text-cobalt">beyond the pitch.</span>
        </h2>
        <span className="sr-only">{RESEARCH_COPY.heading}</span>

        <p className="research-reveal mt-7 text-lg md:text-xl leading-[1.7] text-slate-700 max-w-[50ch]">
          {RESEARCH_COPY.body}
        </p>

        <div className="research-reveal mt-10">
          <a
            href="#research"
            className="group inline-flex items-center gap-2.5 rounded-md bg-[#0F172A] px-6 py-3.5 text-sm md:text-base font-semibold text-white transition-all duration-300 hover:bg-cobalt"
          >
            <span>{RESEARCH_COPY.linkLabel}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
