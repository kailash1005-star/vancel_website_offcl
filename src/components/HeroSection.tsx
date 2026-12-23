import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HERO_COPY, TRUST_STRIP_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MagneticButton } from './MagneticButton';
import Particles from './reactbits/Particles';
import { INTRO_BASE_SCREENS, INTRO_SCREENS } from './intro/timing';
import ShinyText from './reactbits/ShinyText';
import { renderPixelRatio } from '../lib/renderQuality';

gsap.registerPlugin(ScrollTrigger);

const INTRO_EXTRA = INTRO_SCREENS - INTRO_BASE_SCREENS;
/** Screens of scroll the hero holds still after the intro before the cards start to tilt. */
const HERO_REST = 0.9;

const HERO_BACKDROPS = ['/assets/hero-data-layers.jpg', '/assets/hero-safety-prism.jpg'] as const;
const BACKDROP_INTERVAL_MS = 7000;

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
    // No visible border: this card ends flat and full-screen, flush with the section below.
    bg: 'bg-[#0F172A] text-white border-transparent',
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
    title: '3 key pillars for enterprise AI adoption',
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

  const [activeSector, setActiveSector] = useState<number>(0);
  const reducedMotion = useReducedMotion();
  const [activeBackdrop, setActiveBackdrop] = useState(0);
  // Each backdrop shows only once fully downloaded and decoded, so it fades in, never pops.
  const [readyBackdrops, setReadyBackdrops] = useState<boolean[]>(() => HERO_BACKDROPS.map(() => false));
  const readyRef = useRef<boolean[]>(HERO_BACKDROPS.map(() => false));
  const markReady = (idx: number) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const done = () => {
      readyRef.current[idx] = true;
      setReadyBackdrops((r) => (r[idx] ? r : r.map((v, i) => (i === idx ? true : v))));
    };
    (img.decode ? img.decode() : Promise.resolve()).then(done, done);
  };
  // Decorative extras (particles behind the deck) wait until the hero has fully arrived.
  const [extrasReady, setExtrasReady] = useState(false);
  useEffect(() => {
    if (reducedMotion) return;
    let idle = 0;
    const go = () => {
      const run = () => setExtrasReady(true);
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(run, { timeout: 1500 });
      else idle = window.setTimeout(run, 300);
    };
    window.addEventListener('vancel:intro-done', go, { once: true });
    return () => {
      window.removeEventListener('vancel:intro-done', go);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, [reducedMotion]);

  // The hero background images change on their own (paused for reduced motion and hidden tabs).
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      // Move on only to an image that is ready; otherwise keep the current one.
      setActiveBackdrop((i) => {
        const next = (i + 1) % HERO_BACKDROPS.length;
        return readyRef.current[next] ? next : i;
      });
    }, BACKDROP_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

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
        { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.07 }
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
            end: `+=${(11 + INTRO_EXTRA + HERO_REST) * 100}%`,
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              // Thresholds authored against an 11-screen pin, shifted by the longer intro.
              const screens = self.progress * (11 + INTRO_EXTRA + HERO_REST) - INTRO_EXTRA - HERO_REST;
              // Hidden while the cards fan out, but only once the tilt is well under way, so the
              // navbar is seen together with the hero right after the intro.
              const inDeck = screens > 9.6 && screens < 10.67;
              if (screens > 8.91) setDeckNavHidden(inDeck);
            },
            onLeave: () => setDeckNavHidden(false),
            onLeaveBack: () => setDeckNavHidden(false),
          },
        });

        // Crystallize Hero forward along the Z-axis out of the bright platinum space (8.35 -> 8.95)
        deckTl
          // Rises in from below as the intro's studio curtain lifts (layered parallax hand-over).
          .fromTo(
            deckBundleRef.current,
            { scale: 0.92, opacity: 0.6, y: 140 },
            { scale: 1, opacity: 1, y: 0, duration: 1.25, ease: 'power3.out' },
            7.65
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
              backgroundColor: '#131D30',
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

        // The deck was choreographed for a 9-screen intro; start it later to match the longer one.
        deckTl.shiftChildren(INTRO_EXTRA);
        // Then a resting beat: everything from the tilt onward starts HERO_REST screens later,
        // so the hero settles with the navbar before the cards move.
        deckTl.shiftChildren(HERO_REST, false, 9.0 + INTRO_EXTRA);
      });

      mm.add('(max-width: 1023px)', () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${INTRO_SCREENS * 100}%`,
          pin: true,
          pinSpacing: true,
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#05070B]"
    >
      {/* Ambient Studio Spotlight + Ground Shadow behind the 3D Deck for crisp card separation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(59,130,246,0.06)_0%,rgba(148,163,184,0.02)_38%,transparent_70%)]"
      />
      {!reducedMotion && extrasReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
          <Particles
            particleColors={['#93C5FD', '#ffffff']}
            particleCount={110}
            particleSpread={10}
            speed={0.08}
            particleBaseSize={70}
            glow={0.35}
            twinkle={0.4}
            drift="up"
            driftSpeed={0.5}
            hoverEffect="parallax"
            particleHoverFactor={0.6}
            clickBurst={false}
            opacity={0.45}
            pixelRatio={Math.min(renderPixelRatio(), 1.5)}
          />
        </div>
      )}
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
                          onClick={() => setActiveSector(i)}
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
          className="relative w-full h-full flex flex-col justify-center pt-28 pb-24 overflow-hidden bg-transparent shadow-[0_35px_90px_-20px_rgba(15,23,42,0.22)]"
        >
          {/* LAYER 0: Spline 3D Scene (when configured) + Artistic Parallax Slide Stack */}
          <div
            ref={bgStageRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 z-10 bg-[linear-gradient(180deg,#05070B_0%,#0B1120_100%)] will-change-transform"
          >
            {/* Background carousel: two images cross-fade on their own every 7 s, each with a slow drift */}
            {HERO_BACKDROPS.map((src, idx) => {
              const isActive = idx === activeBackdrop && readyBackdrops[idx];
              return (
                <div
                  key={src}
                  className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'low'}
                    onLoad={markReady(idx)}
                    className={`h-full w-full object-cover object-center ${
                      isActive && !reducedMotion ? 'animate-[heroDrift_9s_ease-out_forwards]' : ''
                    }`}
                  />
                </div>
              );
            })}

            {/* Dimming veil: keeps the headline and buttons crisp over the photography */}
            <div className="absolute inset-0 z-20 bg-[#05070B]/62" />
            <div className="absolute inset-0 z-20 bg-[radial-gradient(ellipse_60%_55%_at_50%_48%,rgba(5,7,11,0.55)_0%,transparent_75%)]" />
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#05070B]/85 via-transparent to-[#05070B]/50" />
          </div>

          {/* LAYER 2: Foreground Editorial Typography & Actions */}
          <div
            ref={contentRef}
            className="relative z-30 max-w-site mx-auto w-full px-6 md:px-14 will-change-transform"
          >
            <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
              <h1 className="font-display text-balance font-semibold tracking-[-0.035em] text-white text-[clamp(2.1rem,4.4vw,3.85rem)] leading-[1.06]">
                {HERO_COPY.h1.split(' ').map((word, i, all) => {
                  const accent = i >= all.length - 2; // "your data."
                  return (
                    <span key={`${word}-${i}`} aria-hidden="true">
                      <span className="reveal-mask inline-block pb-[0.14em] -mb-[0.14em]">
                        <span className="hero-line-inner inline-block">
                          {accent ? (
                            <ShinyText
                              text={word}
                              color="#60A5FA"
                              shineColor="#EAF2FF"
                              speed={3.2}
                              delay={1.2}
                            />
                          ) : (
                            word
                          )}
                        </span>
                      </span>
                      {i < all.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </h1>
              <span className="sr-only">{HERO_COPY.h1}</span>

              <p className="hero-sub mt-7 max-w-[54ch] text-base leading-[1.7] text-slate-300 md:text-lg">
                {HERO_COPY.subhead}
              </p>

              <div className="hero-actions mt-10 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
                {/* Primary: solid, with an icon chip that turns on hover and a light sweep */}
                <MagneticButton>
                  <a
                    href="/contact"
                    className="group relative inline-flex h-[52px] w-full items-center justify-between gap-4 overflow-hidden rounded-full bg-white pl-6 pr-1.5 text-[15px] font-semibold tracking-[-0.01em] text-[#0B1020] shadow-[0_10px_40px_-12px_rgba(96,165,250,0.65)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-12px_rgba(96,165,250,0.85)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B] sm:w-auto"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#BFDBFE]/70 to-transparent opacity-0 transition-none group-hover:left-[110%] group-hover:opacity-100 group-hover:transition-[left,opacity] group-hover:duration-700 group-hover:ease-out"
                    />
                    <span className="relative">{HERO_COPY.primaryCta}</span>
                    <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0B1020] text-white transition-colors duration-300 group-hover:bg-cobalt">
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 ease-out group-hover:rotate-45"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </MagneticButton>

                {/* Secondary: glass outline, same height */}
                <a
                  href="#pillars"
                  className="group inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-7 text-[15px] font-medium text-white backdrop-blur-md transition-[background-color,border-color,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.12] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B]"
                >
                  <span>{HERO_COPY.secondaryLink}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </div>

            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <div
            ref={scrollCueRef}
            className="absolute bottom-7 inset-x-0 z-30 max-w-site mx-auto px-6 md:px-14 flex items-center justify-center"
          >
            <a
              href="#trust"
              aria-label="Scroll to explore"
              className="group flex flex-col items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-slate-400 transition-colors hover:text-white"
            >
              <span>Scroll</span>
              <span className="relative block h-8 w-px overflow-hidden bg-white/15">
                <span className="absolute inset-x-0 top-0 h-3 animate-[heroCue_1.8s_ease-in-out_infinite] bg-cobalt-soft" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
