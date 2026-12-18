import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { HERO_COPY, TRUST_STRIP_COPY } from '../content/homepage';
import { SPLINE_SCENES } from '../config/spline';
import { useReducedMotion } from '../hooks/useReducedMotion';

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
    alt: 'On-premise sovereign AI compute monolith in brushed black aluminum and cobalt light',
  },
  {
    id: 'data-engineering',
    index: '02',
    label: 'Data engineering',
    image: '/assets/hero-data-layers.jpg',
    alt: 'Precision-stacked architectural glass layers representing structured enterprise data',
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
    bg: 'bg-[#F1F5F9] text-[#0F172A] border-slate-300',
    zOffset: -70,
    xOffset: 36,
    yOffset: -10,
  },
  {
    index: '03',
    title: 'The AI your teams want is the AI your compliance team cannot approve.',
    bg: 'bg-[#E2E8F0] text-[#0F172A] border-slate-300',
    zOffset: -140,
    xOffset: 72,
    yOffset: -20,
  },
  {
    index: '04',
    title: 'We have a simple belief: you should own your intelligence.',
    bg: 'bg-[#F8FAFC] text-[#0F172A] border-slate-300',
    zOffset: -210,
    xOffset: 108,
    yOffset: -30,
  },
  {
    index: '05',
    title: 'Three things, done properly.',
    bg: 'bg-[#1E293B] text-white border-white/20',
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

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeSector, setActiveSector] = useState<number>(0);
  const [isPaused, setIsPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  // Auto-advance artistic parallax slides
  useEffect(() => {
    if (reducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused]);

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
            end: '+=200%',
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              const inDeck = self.progress > 0.03 && self.progress < 0.88;
              setDeckNavHidden(inDeck);
            },
            onLeave: () => setDeckNavHidden(false),
            onLeaveBack: () => setDeckNavHidden(false),
          },
        });

        // Phase 1: Zoom out & rotate the stacked bundle to show the 3D side view of the deck
        deckTl
          .to(
            deckBundleRef.current,
            {
              scale: 0.62,
              rotateY: -22,
              rotateX: 7,
              x: -55,
              y: -15,
              duration: 0.38,
              ease: 'power2.inOut',
            },
            0
          )
          .to(
            frontCardRef.current,
            {
              borderRadius: '24px',
              duration: 0.34,
              ease: 'power2.inOut',
            },
            0
          )
          .to(
            '.deck-behind-card',
            {
              opacity: 1,
              duration: 0.3,
              stagger: 0.04,
              ease: 'power2.out',
            },
            0.08
          )
          .to(
            deckShadowRef.current,
            {
              opacity: 0.65,
              scale: 1,
              duration: 0.35,
              ease: 'power2.out',
            },
            0.08
          )
          // Phase 2: Peel Hero card cleanly off to the left
          .to(
            frontCardRef.current,
            {
              xPercent: -135,
              rotateY: -32,
              opacity: 0,
              duration: 0.34,
              ease: 'power2.in',
            },
            0.4
          )
          // Phase 3: Pull the next section card forward and expand to full viewport
          .to(
            nextSectionCardRef.current,
            {
              z: 0,
              x: 0,
              y: 0,
              borderRadius: '0px',
              duration: 0.38,
              ease: 'power2.out',
            },
            0.6
          )
          .to(
            '.deck-tail-card',
            {
              opacity: 0,
              duration: 0.25,
              ease: 'power2.out',
            },
            0.62
          )
          .to(
            deckShadowRef.current,
            {
              opacity: 0,
              duration: 0.25,
              ease: 'power2.out',
            },
            0.62
          )
          .to(
            deckBundleRef.current,
            {
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              x: 0,
              y: 0,
              duration: 0.4,
              ease: 'power2.inOut',
            },
            0.62
          )
          .fromTo(
            nextHeadingRef.current,
            { x: -48 },
            { x: 0, duration: 0.38, ease: 'power2.out' },
            0.62
          );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const prevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#EAEFF6] [perspective:1800px]"
    >
      {/* Ground Shadow under the 3D Deck on plain light background */}
      <div
        ref={deckShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[68vw] max-w-[960px] h-24 rounded-full bg-slate-900/45 blur-3xl opacity-0 scale-90"
      />

      {/* 3D Stacked Deck Bundle */}
      <div
        ref={deckBundleRef}
        className="relative w-full h-[100svh] [transform-style:preserve-3d] will-change-transform"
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
              <div className="flex items-center justify-between font-mono text-xs tracking-widest opacity-70">
                <span>{card.index} // VANCEL</span>
                <span>{isNextSection ? 'NEXT SECTION' : 'SECTION PREVIEW'}</span>
              </div>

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
          style={{ zIndex: 20, transform: 'translateZ(0px)' }}
          className="relative w-full h-full flex flex-col justify-center pt-28 pb-24 overflow-hidden bg-[#0F172A] shadow-[0_35px_90px_-20px_rgba(15,23,42,0.5)]"
        >
          {/* LAYER 0: Spline 3D Scene (when configured) + Artistic Parallax Slide Stack */}
          <div
            ref={bgStageRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 will-change-transform"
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
                              className="w-full h-full object-cover object-center"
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
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                );
              })
            )}

            {/* Editorial legibility gradient veil */}
            <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/65 to-[#1E293B]/35" />
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0F172A] via-transparent to-[#0F172A]/75" />
          </div>

          {/* LAYER 1: Midground Floating Architectural Frame */}
          <div
            ref={midgroundRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 md:inset-12 z-10 border border-white/[0.07] rounded-2xl will-change-transform hidden sm:block"
          >
            <div className="absolute top-4 left-5 flex items-center gap-3 font-mono text-[11px] tracking-widest uppercase text-[#9CA3AF]">
              <span className="h-1.5 w-1.5 rounded-full bg-cobalt-light" />
              <span>{HERO_SLIDES[activeSlide].label}</span>
            </div>
            <div className="absolute top-4 right-5 font-mono text-[11px] tracking-widest text-[#788194]">
              {HERO_SLIDES[activeSlide].index} / 0{HERO_SLIDES.length}
            </div>
          </div>

          {/* LAYER 2: Foreground Editorial Typography & Actions */}
          <div
            ref={contentRef}
            className="relative z-20 max-w-site mx-auto w-full px-6 md:px-14 will-change-transform"
          >
            <div className="max-w-[780px]">
              <h1 className="font-display font-semibold tracking-[-0.04em] text-[#F3F4F6] text-[clamp(2.9rem,6.4vw,5.75rem)] leading-[0.98]">
                <span className="reveal-mask block">
                  <span className="hero-line-inner block">Adopt AI without</span>
                </span>
                <span className="reveal-mask block mt-1">
                  <span className="hero-line-inner block">
                    handing over{' '}
                    <span className="font-serif italic font-normal text-[#93C5FD] tracking-[-0.01em]">
                      your data.
                    </span>
                  </span>
                </span>
              </h1>
              <span className="sr-only">{HERO_COPY.h1}</span>

              <p className="hero-sub mt-7 text-base sm:text-lg md:text-[1.22rem] leading-[1.6] text-[#D1D5DB] max-w-[52ch]">
                {HERO_COPY.subhead}
              </p>

              <div className="hero-actions mt-9 flex flex-wrap items-center gap-5">
                <a
                  href="#cta"
                  className="inline-flex items-center gap-2.5 rounded-md bg-cobalt px-7 py-4 text-sm md:text-base font-medium text-white transition-all duration-300 hover:bg-cobalt-light shadow-[0_12px_36px_-8px_rgba(37,99,235,0.65)]"
                >
                  <span>{HERO_COPY.primaryCta}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#pillars"
                  className="group inline-flex items-center gap-2 rounded-md border border-white/[0.18] bg-black/55 backdrop-blur-sm px-5 py-4 text-sm md:text-base font-medium text-[#F3F4F6] hover:border-white/40 transition-all"
                >
                  <span>{HERO_COPY.secondaryLink}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[#9CA3AF] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-cobalt-light"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Parallax Slider Controls & Scroll Cue */}
          <div className="absolute bottom-7 inset-x-0 z-20 max-w-site mx-auto px-6 md:px-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous visual scene"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-[#D1D5DB] hover:border-white/40 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next visual scene"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-[#D1D5DB] hover:border-white/40 hover:text-white transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2.5">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`group flex items-center gap-2 text-xs font-mono transition-colors ${
                      idx === activeSlide ? 'text-white' : 'text-[#788194] hover:text-[#D1D5DB]'
                    }`}
                  >
                    <span>{slide.index}</span>
                    <span
                      className={`h-px transition-all duration-500 ${
                        idx === activeSlide ? 'w-8 bg-cobalt-light' : 'w-3 bg-white/20'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <a
              href="#trust"
              aria-label="Scroll to explore"
              className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-[#9CA3AF] hover:text-white transition-colors"
            >
              <span>Scroll</span>
              <ChevronDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
