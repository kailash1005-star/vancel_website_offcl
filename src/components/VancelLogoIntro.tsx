import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';
import PatternWaves from './PatternWaves';
import { LogoMark3D, MARK_ARRIVE, MARK_LOCK } from './intro/LogoMark3D';
import { Wordmark } from './intro/Wordmark';
import { playOnIntroClock, whenIntroClockStarted } from './intro/clock';

/** The world around the mark (silk, marquee, crosshairs) appears as the mark nears the centre. */
const ENV_REVEAL = MARK_ARRIVE - 0.4;
/** Tells the rest of the page (Skip button, progress line) that the scene is now showing. */
export const INTRO_ENV_EVENT = 'vancel:intro-env';

/**
 * Brand opening on the interactive PatternWaves silk backdrop:
 * - The Vancel mark, in 3D, rolls in from the left and locks into the centre.
 * - Once it locks, the VANCEL wordmark rises letter by letter and a light
 *   sweeps across it; then the slogan and the scroll cue arrive.
 */
export function VancelLogoIntro() {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const bgTickerRef = useRef<HTMLDivElement>(null);
  const datumHRef = useRef<HTMLDivElement>(null);
  const datumVRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const sloganRef = useRef<HTMLParagraphElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const silkRef = useRef<HTMLDivElement>(null);
  const [silkReady, setSilkReady] = useState(reducedMotion);
  useEffect(() => {
    if (reducedMotion) {
      setSilkReady(true);
      return;
    }
    let idle = 0;
    const stop = whenIntroClockStarted(() => {
      const go = () => setSilkReady(true);
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(go, { timeout: 700 });
      else idle = window.setTimeout(go, 150);
    });
    return () => {
      stop();
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, [reducedMotion]);
  const tickerWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    let detach = () => {};
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });

      // 1. Black stage: only the spinning mark travels in. As it nears the centre, the world
      //    around it fades up: silk waves, vignette, marquee, then the crosshairs slice across.
      if (silkRef.current) {
        tl.fromTo(silkRef.current, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, ENV_REVEAL);
      }
      if (haloRef.current) {
        tl.fromTo(haloRef.current, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, ENV_REVEAL);
      }
      if (tickerWrapRef.current) {
        tl.fromTo(
          tickerWrapRef.current,
          { opacity: 0 },
          { opacity: 0.055, duration: 1.6, ease: 'power2.out' },
          ENV_REVEAL + 0.15
        );
      }
      if (datumHRef.current) {
        tl.fromTo(
          datumHRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.9, ease: 'power3.inOut' },
          ENV_REVEAL + 0.1
        );
      }
      if (datumVRef.current) {
        tl.fromTo(
          datumVRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.9, ease: 'power3.inOut' },
          ENV_REVEAL + 0.16
        );
      }
      tl.call(() => window.dispatchEvent(new Event(INTRO_ENV_EVENT)), [], ENV_REVEAL);

      // 3. The mark locks in (LogoMark3D); the name rises letter by letter.
      const letters = wordRef.current?.querySelectorAll('[data-wm-letter]');
      if (letters?.length) {
        tl.fromTo(
          letters,
          { y: 120 },
          { y: 0, duration: 0.95, ease: 'expo.out', stagger: 0.075 },
          MARK_LOCK + 0.1
        );
      }
      // 4. A light sweeps across the finished name.
      const glint = wordRef.current?.querySelector('[data-wm-glint]');
      if (glint) {
        tl.fromTo(
          glint,
          { attr: { x: -220 }, opacity: 1 },
          { attr: { x: 940 }, duration: 1.1, ease: 'power2.inOut' },
          MARK_LOCK + 0.85
        ).set(glint, { opacity: 0 });
      }

      // 5. Slogan glides in from the right
      if (sloganRef.current) {
        tl.fromTo(
          sloganRef.current,
          { x: 42, opacity: 0, letterSpacing: '0.42em' },
          { x: 0, opacity: 1, letterSpacing: '0.30em', duration: 0.95, ease: 'expo.out' },
          MARK_LOCK + 1.35
        );
      }

      // 6. Calm Scroll-to-Explore cue arrives
      if (cueRef.current) {
        tl.fromTo(
          cueRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          MARK_LOCK + 2
        );
      }

      // Soften datum crosshairs once lockup completes
      if (datumHRef.current) {
        tl.to(datumHRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, MARK_LOCK + 1.6);
      }
      if (datumVRef.current) {
        tl.to(datumVRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, MARK_LOCK + 1.6);
      }
      // Stepped by the intro clock, in sync with the 3D mark.
      detach = playOnIntroClock(tl);

      // Continuous right-to-left ambient kinetic ticker behind the brand lockup
      if (bgTickerRef.current) {
        gsap.fromTo(
          bgTickerRef.current,
          { xPercent: 0 },
          { xPercent: -50, duration: 28, ease: 'none', repeat: -1 }
        );
      }
    }, rootRef);

    return () => {
      detach();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      className="relative w-full h-full bg-[#06070A] flex flex-col items-center justify-center px-6 select-none overflow-hidden"
      aria-label="Vancel — Governed by frontier design"
    >
      {/* React Bits PatternWaves interactive silk background */}
      <div
        ref={silkRef}
        style={reducedMotion ? undefined : { opacity: 0 }}
        className="pointer-events-auto absolute inset-0 z-0"
      >
        {silkReady && (
        <PatternWaves
          preset="silk"
          color="#3B82F6"
          backgroundColor="#06070A"
          opacity={0.45}
          fade="edges"
          interactive
          cursorSize={55}
          cursorStrength={0.3}
          markSize={0.8}
          depth={0.45}
          shine={0.55}
          contrast={0.85}
          speed={1.35}
          fadeSize={0.85}
        />
        )}
      </div>

      {/* Subtle architectural cobalt ambient vignette for legibility */}
      <div
        ref={haloRef}
        aria-hidden="true"
        style={reducedMotion ? undefined : { opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_54%_48%_at_50%_42%,rgba(6,7,10,0.68)_0%,rgba(6,7,10,0.32)_46%,rgba(6,7,10,0.12)_76%)]"
      />

      {/* Quiet architectural datum hairlines */}
      <div
        ref={datumHRef}
        aria-hidden="true"
        style={reducedMotion ? undefined : { opacity: 0 }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent origin-center"
      />
      <div
        ref={datumVRef}
        aria-hidden="true"
        style={reducedMotion ? undefined : { opacity: 0 }}
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent origin-center"
      />

      {/* Subtle oversized right-to-left ambient ticker echoing the 3D running marquee */}
      <div
        ref={tickerWrapRef}
        aria-hidden="true"
        style={{ opacity: reducedMotion ? 0.055 : 0 }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-[2] overflow-hidden"
      >
        <div
          ref={bgTickerRef}
          style={{ fontFamily: "'Michroma', 'Space Grotesk', system-ui, sans-serif" }}
          className="flex w-max whitespace-nowrap text-[clamp(4.5rem,14vw,12rem)] tracking-[0.14em] text-white uppercase will-change-transform"
        >
          <span className="pr-16">OWN YOUR INTELLIGENCE &nbsp;•&nbsp;</span>
          <span className="pr-16">OWN YOUR INTELLIGENCE &nbsp;•&nbsp;</span>
        </div>
      </div>

      {/* The 3D mark: full-bleed so it can roll in from the left edge */}
      <LogoMark3D slotRef={slotRef} still={reducedMotion} className="pointer-events-none absolute inset-0 z-[5]" />

      {/* Center Brand Lockup: the mark's landing slot, then the name */}
      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-[920px]">
        <div ref={slotRef} aria-hidden="true" className="aspect-[268/245] w-[clamp(140px,min(24vw,30vh),290px)]" />

        <div ref={wordRef} className="mt-[clamp(22px,4.5vh,44px)] w-[clamp(200px,min(46vw,52vh),420px)]">
          <Wordmark revealed={reducedMotion} className="block h-auto w-full overflow-visible drop-shadow-[0_10px_34px_rgba(37,99,235,0.45)]" />
        </div>

        {/* Slogan */}
        <p
          ref={sloganRef}
          // Start hidden from the very first paint; the intro timeline fades it in.
          style={reducedMotion ? undefined : { opacity: 0 }}
          className="mt-6 font-mono text-[10px] sm:text-[11px] md:text-xs font-medium tracking-[0.30em] pl-[0.30em] uppercase text-slate-300"
        >
          Governed by frontier design
        </p>
      </div>

      {/* Quiet Scroll-to-Explore Indicator (breathing vertical line, no bounce icon) */}
      <div
        ref={cueRef}
        style={reducedMotion ? undefined : { opacity: 0 }}
        className="pointer-events-none absolute bottom-8 sm:bottom-10 inset-x-0 z-10 flex flex-col items-center gap-3 text-slate-400"
      >
        <span className="font-mono text-[10px] tracking-[0.3em] pl-[0.3em] uppercase">
          Scroll to explore
        </span>
        <span
          aria-hidden="true"
          className="relative h-8 w-px overflow-hidden bg-white/15"
        >
          <span className="absolute inset-x-0 top-0 h-1/2 bg-cobalt-soft animate-pulse" />
        </span>
      </div>
    </div>
  );
}
