import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { HERO_COPY, TRUST_STRIP_COPY } from '../content/homepage';
import { SPLINE_SCENES } from '../config/spline';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MagneticButton } from './MagneticButton';

const SplineScene = lazy(() =>
  import('./SplineScene').then((m) => ({ default: m.SplineScene }))
);

gsap.registerPlugin(ScrollTrigger);

const HERO_SLIDES = [
  {
    id: 'private-ai',
    index: '01',
    label: 'Private AI',
    image: '/assets/hero-sovereign-vault.jpg',
    alt: 'On-premise sovereign AI compute monolith in dark brushed titanium and cobalt light',
  },
  {
    id: 'data-engineering',
    index: '02',
    label: 'Data engineering',
    image: '/assets/hero-data-layers.jpg',
    alt: 'Precision-stacked dark architectural glass layers representing structured enterprise data',
  },
  {
    id: 'ai-safety',
    index: '03',
    label: 'AI safety',
    image: '/assets/hero-safety-prism.jpg',
    alt: 'Optical prism splitting light into aligned cobalt and emerald planes for causal explainability',
  },
] as const;

const SECTOR_IMAGES = [
  '/assets/sector-banking.jpg',
  '/assets/sector-healthcare.jpg',
  '/assets/sector-public.jpg',
  '/assets/sector-energy.jpg',
] as const;

const DECK_BEHIND_CARDS = [
  {
    index: '02',
    title: 'Built for organisations where data cannot leave.',
    bg: 'bg-[#0F172A] text-white border-white/20',
    zOffset: -70,
    xOffset: 36,
    yOffset: -10,
  },
  {
    index: '03',
    title: 'The AI your teams want is the AI your compliance team cannot approve.',
    bg: 'bg-[#162033] text-white border-white/20',
    zOffset: -140,
    xOffset: 72,
    yOffset: -20,
  },
  {
    index: '04',
    title: 'We have a simple belief: you should own your intelligence.',
    bg: 'bg-[#1E293B] text-white border-white/20',
    zOffset: -210,
    xOffset: 108,
    yOffset: -30,
  },
  {
    index: '05',
    title: 'Three things, done properly.',
    bg: 'bg-[#283548] text-white border-white/25',
    zOffset: -280,
    xOffset: 144,
    yOffset: -40,
  },
] as const;

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const deckBundleRef = useRef<HTMLDivElement>(null);
  const frontCardRef = useRef<HTMLDivElement>(null);
  const nextSectionCardRef = useRef<HTMLDivElement>(null);
  const nextHeadingRef = useRef<HTMLParagraphElement>(null);
  const deckShadowRef = useRef<HTMLDivElement>(null);
  const bgStageRef = useRef<HTMLDivElement>(null);
  const midgroundRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeSector, setActiveSector] = useState<number>(0);
  const reducedMotion = useReducedMotion();

  // Auto-advance artistic parallax slides every few seconds
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [reducedMotion, activeSlide]);

  // Multi-layer pointer parallax
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const section = sectionRef.current;

    const xToBg = bgStageRef.current
      ? gsap.quickTo(bgStageRef.current, 'x', { duration: 0.9, ease: 'power3.out' })
      : null;
    const yToBg = bgStageRef.current
      ? gsap.quickTo(bgStageRef.current, 'y', { duration: 0.9, ease: 'power3.out' })
      : null;

    const xToMid = midgroundRef.current
      ? gsap.quickTo(midgroundRef.current, 'x', { duration: 0.75, ease: 'power3.out' })
      : null;
    const yToMid = midgroundRef.current
      ? gsap.quickTo(midgroundRef.current, 'y', { duration: 0.75, ease: 'power3.out' })
      : null;

    const xToFg = contentRef.current
      ? gsap.quickTo(contentRef.current, 'x', { duration: 0.65, ease: 'power3.out' })
      : null;
    const yToFg = contentRef.current
      ? gsap.quickTo(contentRef.current, 'y', { duration: 0.65, ease: 'power3.out' })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      xToBg?.(nx * -34);
      yToBg?.(ny * -24);
      xToMid?.(nx * 24);
      yToMid?.(ny * 16);
      xToFg?.(nx * 10);
      yToFg?.(ny * 8);
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      section.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  // Entrance & 3D Deck-of-Cards Scroll Choreography
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.12 }
      )
        .fromTo(
          '.hero-sub',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85 },
          '-=0.65'
        )
        .fromTo(
          '.hero-actions',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          '-=0.6'
        );

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!deckBundleRef.current || !frontCardRef.current || !deckShadowRef.current) return;

        const setDeckNavHidden = (hidden: boolean) => {
          window.dispatchEvent(new CustomEvent('vancel:deck-nav', { detail: { hidden } }));
        };

        const deckTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '+=1100%',
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              const inDeck = self.progress > 0.83 && self.progress < 0.97;
              if (self.progress > 0.81) setDeckNavHidden(inDeck);
            },
            onLeave: () => setDeckNavHidden(false),
            onLeaveBack: () => setDeckNavHidden(false),
          },
        });

        // Crystallize Hero forward along the Z-axis out of the bright platinum space (8.35 -> 8.95)
        deckTl
          .fromTo(
            deckBundleRef.current,
            { scale: 0.94, opacity: 0.85, y: 0 },
            { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            8.35
          )
          .set(sectionRef.current, { perspective: 1800, backgroundColor: '#05070B' }, 8.95)
          .set(deckBundleRef.current, { transformStyle: 'preserve-3d' }, 8.95)
          .set(
            frontCardRef.current,
            {
              zIndex: 20,
              backgroundImage: 'linear-gradient(180deg, #05070B 0%, #0B1120 100%)',
            },
            8.95
          );

        // Phase 1: Zoom out & rotate the stacked bundle to show the 3D side view of the deck
        deckTl
          .to(
            sectionRef.current,
            {
              backgroundColor: '#1E293B',
              duration: 0.72,
              ease: 'power2.inOut',
            },
            9.0
          )
          .to(
            deckBundleRef.current,
            {
              scale: 0.62,
              rotateY: -22,
              rotateX: 7,
              x: -55,
              y: -15,
              duration: 0.76,
              ease: 'power2.inOut',
            },
            9.0
          )
          .to(
            frontCardRef.current,
            {
              borderRadius: '24px',
              boxShadow: '0 40px 100px -20px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.18)',
              duration: 0.68,
              ease: 'power2.inOut',
            },
            9.0
          )
          .to(
            '.deck-behind-card',
            {
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power2.out',
            },
            9.16
          )
          .to(
            deckShadowRef.current,
            {
              opacity: 0.65,
              scale: 1,
              duration: 0.7,
              ease: 'power2.out',
            },
            9.16
          )
          // Phase 2: Peel Hero card cleanly off to the left
          .to(
            frontCardRef.current,
            {
              xPercent: -135,
              rotateY: -32,
              opacity: 0,
              duration: 0.68,
              ease: 'power2.in',
            },
            9.8
          )
          // Phase 3: Pull the next section card forward and expand to full viewport
          .to(
            nextSectionCardRef.current,
            {
              z: 0,
              x: 0,
              y: 0,
              borderRadius: '0px',
              duration: 0.76,
              ease: 'power2.out',
            },
            10.2
          )
          .to(
            '.deck-tail-card',
            {
              opacity: 0,
              duration: 0.5,
              ease: 'power2.out',
            },
            10.24
          )
          .to(
            deckShadowRef.current,
            {
              opacity: 0,
              duration: 0.5,
              ease: 'power2.out',
            },
            10.24
          )
          .to(
            deckBundleRef.current,
            {
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              x: 0,
              y: 0,
              duration: 0.8,
              ease: 'power2.inOut',
            },
            10.24
          )
          .fromTo(
            nextHeadingRef.current,
            { x: -48 },
            { x: 0, duration: 0.76, ease: 'power2.out' },
            10.24
          );
      });

      mm.add('(max-width: 1023px)', () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=900%',
          pin: true,
          pinSpacing: true,
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);

  const handleHeroClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    nextSlide();
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#05070B]"
    >
      {/* Ambient Studio Spotlight + Ground Shadow behind the 3D Deck for crisp card separation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(59,130,246,0.14)_0%,rgba(148,163,184,0.06)_38%,transparent_72%)]"
      />
      <div
        ref={deckShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[68vw] max-w-[960px] h-24 rounded-full bg-black/75 blur-3xl opacity-0 scale-90"
      />

      {/* 3D Stacked Deck Bundle */}
      <div
        ref={deckBundleRef}
        className="relative w-full h-[100dvh]"
      >
        {/* Behind Cards in the Deck (Sections 02..05 stacked in Z-depth) */}
        {DECK_BEHIND_CARDS.map((card, idx) => {
          const isNextSection = idx === 0;
          return (
            <div
              key={card.index}
              ref={isNextSection ? nextSectionCardRef : undefined}
              aria-hidden="true"
              style={{
                transform: `translateZ(${card.zOffset}px) translateX(${card.xOffset}px) translateY(${card.yOffset}px)`,
                zIndex: 10 - idx,
              }}
              className={`deck-behind-card ${
                isNextSection ? '' : 'deck-tail-card'
              } hidden lg:flex opacity-0 absolute inset-0 rounded-3xl border pt-24 pb-12 px-14 flex-col justify-between shadow-[0_30px_70px_-20px_rgba(15,23,42,0.3)] ${card.bg}`}
            >
              <div className="my-auto max-w-site w-full mx-auto">
                <p
                  ref={isNextSection ? nextHeadingRef : undefined}
                  className="font-display text-4xl xl:text-5xl font-semibold tracking-[-0.03em] max-w-[24ch] leading-[1.06]"
                >
                  {card.title}
                </p>

                {isNextSection && (
                  <div className="mt-10 flex items-stretch gap-3 h-[320px] pointer-events-auto">
                    {TRUST_STRIP_COPY.industries.map((ind, i) => {
                      const isExpanded = activeSector === i;
                      return (
                        <div
                          key={ind}
                          onMouseEnter={() => setActiveSector(i)}
                          className={`group relative rounded-2xl overflow-hidden border border-slate-300/80 bg-[#0F172A] transition-all duration-700 ease-expo cursor-pointer ${
                            isExpanded ? 'flex-[2.2]' : 'flex-[0.85]'
                          }`}
                        >
                          <img
                            src={SECTOR_IMAGES[i]}
                            alt={ind}
                            className={`w-full h-full object-cover transition-all duration-700 ${
                              isExpanded
                                ? 'scale-105 opacity-95 brightness-105'
                                : 'scale-100 opacity-70 grayscale-[35%]'
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-3">
                            <div>
                              <span className="font-mono text-xs tracking-widest text-cobalt-soft">
                                0{i + 1}
                              </span>
                              <h3 className="mt-1 font-display text-lg xl:text-xl font-semibold text-white leading-tight">
                                {ind}
                              </h3>
                            </div>
                            <ArrowUpRight
                              className={`w-4 h-4 text-cobalt-soft transition-opacity duration-300 ${
                                isExpanded ? 'opacity-100' : 'opacity-0'
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="h-px w-32 bg-cobalt/50" />
            </div>
          );
        })}

        {/* Front Card: Full Hero Experience */}
        <div
          ref={frontCardRef}
          onClick={handleHeroClick}
          className="relative w-full h-full flex flex-col justify-center pt-28 pb-24 overflow-hidden bg-transparent shadow-[0_35px_90px_-20px_rgba(15,23,42,0.22)] cursor-pointer"
        >
          {/* LAYER 0: Spline 3D Scene (when configured) + Artistic Parallax Slide Stack */}
          <div
            ref={bgStageRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 z-10 bg-[linear-gradient(180deg,#05070B_0%,#0B1120_100%)] will-change-transform"
          >
            {SPLINE_SCENES.hero ? (
              <Suspense fallback={null}>
                <SplineScene
                  sceneUrl={SPLINE_SCENES.hero}
                  className="pointer-events-auto"
                  fallback={
                    <>
                      {HERO_SLIDES.map((slide, idx) => {
                        const isActive = idx === activeSlide;
                        return (
                          <div
                            key={slide.id}
                            className={`absolute inset-0 transition-all duration-[1100ms] ease-expo ${
                              isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0'
                            }`}
                          >
                            <img
                              src={slide.image}
                              alt={slide.alt}
                              className="w-full h-full object-cover object-center opacity-95"
                            />
                          </div>
                        );
                      })}
                    </>
                  }
                />
              </Suspense>
            ) : (
              HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-[1100ms] ease-expo ${
                      isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.alt}
                      className="w-full h-full object-cover object-center opacity-95"
                    />
                  </div>
                );
              })
            )}

            {/* Dark editorial legibility gradient veil */}
            <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#05070B]/92 via-[#05070B]/62 to-transparent" />
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#05070B]/85 via-transparent to-[#05070B]/55" />
          </div>

          {/* LAYER 1: Midground Floating Architectural Frame */}
          <div
            ref={midgroundRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 md:inset-12 z-[15] border border-white/15 rounded-2xl will-change-transform hidden sm:block"
          />

          {/* LAYER 2: Foreground Editorial Typography & Actions */}
          <div
            ref={contentRef}
            className="relative z-30 max-w-site mx-auto w-full px-6 md:px-14 will-change-transform"
          >
            <div className="max-w-[780px]">
              <h1 className="font-display font-semibold tracking-[-0.04em] text-white text-[clamp(2.9rem,6.4vw,5.75rem)] leading-[0.98]">
                <span className="reveal-mask block">
                  <span className="hero-line-inner block">Adopt AI without</span>
                </span>
                <span className="reveal-mask block mt-1">
                  <span className="hero-line-inner block">
                    handing over{' '}
                    <span className="font-serif italic font-normal text-cobalt-soft tracking-[-0.01em]">
                      your data.
                    </span>
                  </span>
                </span>
              </h1>
              <span className="sr-only">{HERO_COPY.h1}</span>

              <p className="hero-sub mt-7 text-base sm:text-lg md:text-[1.22rem] leading-[1.6] text-slate-300 max-w-[52ch]">
                {HERO_COPY.subhead}
              </p>

              <div className="hero-actions mt-9 flex flex-wrap items-center gap-5">
                <MagneticButton>
                  <a
                    href="#cta"
                    className="inline-flex items-center gap-2.5 rounded-md bg-cobalt px-7 py-4 text-sm md:text-base font-medium text-white transition-all duration-300 hover:bg-[#1D4ED8] shadow-[0_12px_32px_-8px_rgba(37,99,235,0.55)]"
                  >
                    <span>{HERO_COPY.primaryCta}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </MagneticButton>

                <a
                  href="#pillars"
                  className="group inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 backdrop-blur-sm px-5 py-4 text-sm md:text-base font-medium text-white hover:border-white/40 hover:bg-white/10 transition-all"
                >
                  <span>{HERO_COPY.secondaryLink}</span>
                  <ArrowRight
                    className="w-4 h-4 text-slate-300 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-cobalt-soft"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <div
            ref={scrollCueRef}
            className="absolute bottom-7 inset-x-0 z-30 max-w-site mx-auto px-6 md:px-14 flex items-center justify-end"
          >
            <a
              href="#trust"
              aria-label="Scroll to explore"
              className="inline-flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <ChevronDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
