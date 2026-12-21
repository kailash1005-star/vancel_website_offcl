import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';
import PatternWaves from './PatternWaves';
import { KeyedLogoVideo } from './KeyedLogoVideo';

/**
 * Modern Kinetic Brand Opening (matches the 3D running marquee motion language):
 * - Interactive React Bits PatternWaves cobalt silk backdrop on #06070A.
 * - Subtle oversized right-to-left ambient Michroma ticker echoing the running scene.
 * - Counter-motion lockup: exact Vancel emblem enters left -> center while each
 *   razor-sharp Michroma letter of "VANCEL" sweeps right -> left into center lock.
 * - Cobalt rule slices right-to-left, "GOVERNED BY FRONTIER DESIGN" arrives,
 *   and calm "SCROLL TO EXPLORE" indicator waits at bottom.
 */
export function VancelLogoIntro() {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const bgTickerRef = useRef<HTMLDivElement>(null);
  const datumHRef = useRef<HTMLDivElement>(null);
  const datumVRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const sloganRef = useRef<HTMLParagraphElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. (0.0 -> 0.9s) Architectural datum hairlines slice across
      if (datumHRef.current) {
        tl.fromTo(
          datumHRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.9, ease: 'power3.inOut' },
          0
        );
      }
      if (datumVRef.current) {
        tl.fromTo(
          datumVRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.9, ease: 'power3.inOut' },
          0.06
        );
      }

      // 2. Ambient background vignette wakes up
      if (haloRef.current) {
        tl.fromTo(
          haloRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 1.2, ease: 'power2.out' },
          0.1
        );
      }

      // 5. Cobalt hairline slices right -> left + slogan glides in from right
      if (sloganRef.current) {
        tl.fromTo(
          sloganRef.current,
          { x: 42, opacity: 0, letterSpacing: '0.42em' },
          { x: 0, opacity: 1, letterSpacing: '0.30em', duration: 0.95, ease: 'expo.out' },
          4.2
        );
      }

      // 6. Calm Scroll-to-Explore cue arrives
      if (cueRef.current) {
        tl.fromTo(
          cueRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          4.9
        );
      }

      // Soften datum crosshairs once lockup completes
      if (datumHRef.current) {
        tl.to(datumHRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, 4.6);
      }
      if (datumVRef.current) {
        tl.to(datumVRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, 4.6);
      }

      // Continuous right-to-left ambient kinetic ticker behind the brand lockup
      if (bgTickerRef.current) {
        gsap.fromTo(
          bgTickerRef.current,
          { xPercent: 0 },
          { xPercent: -50, duration: 28, ease: 'none', repeat: -1 }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      className="relative w-full h-full bg-[#06070A] flex flex-col items-center justify-center px-6 select-none overflow-hidden"
      aria-label="Vancel — Governed by frontier design"
    >
      {/* React Bits PatternWaves interactive silk background */}
      <div className="pointer-events-auto absolute inset-0 z-0">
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
      </div>

      {/* Subtle architectural cobalt ambient vignette for legibility */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_54%_48%_at_50%_42%,rgba(6,7,10,0.68)_0%,rgba(6,7,10,0.32)_46%,rgba(6,7,10,0.12)_76%)]"
      />

      {/* Quiet architectural datum hairlines */}
      <div
        ref={datumHRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent origin-center"
      />
      <div
        ref={datumVRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent origin-center"
      />

      {/* Subtle oversized right-to-left ambient ticker echoing the 3D running marquee */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-[2] overflow-hidden opacity-[0.055]"
      >
        <div
          ref={bgTickerRef}
          style={{ fontFamily: "'Michroma', 'Space Grotesk', system-ui, sans-serif" }}
          className="flex w-max whitespace-nowrap text-[clamp(4.5rem,14vw,12rem)] tracking-[0.14em] text-white uppercase will-change-transform"
        >
          <span className="pr-16">OWN YOUR INTELLIGENCE &nbsp;•&nbsp; VANCEL &nbsp;•&nbsp;</span>
          <span className="pr-16">OWN YOUR INTELLIGENCE &nbsp;•&nbsp; VANCEL &nbsp;•&nbsp;</span>
        </div>
      </div>

      {/* Center Brand Lockup — supplied Vancel logo animation (logo + company name) */}
      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-[920px]">
        {reducedMotion ? (
          <img
            src="/assets/vancel-logo.png"
            alt="Vancel"
            className="w-[240px] sm:w-[300px] h-auto object-contain brightness-[1.7]"
          />
        ) : (
          <KeyedLogoVideo
            src="/assets/VANCEL_LOGO_ANIMATION_32fc2eac_1080p.mp4"
            fallbackSrc="/assets/vancel-logo.png"
            className="aspect-video w-[min(92vw,860px)] max-h-[62vh] drop-shadow-[0_18px_60px_rgba(37,99,235,0.45)]"
          />
        )}

        {/* Slogan */}
        <p
          ref={sloganRef}
          className="mt-5 font-mono text-[10px] sm:text-[11px] md:text-xs font-medium tracking-[0.30em] pl-[0.30em] uppercase text-slate-300"
        >
          Governed by frontier design
        </p>
      </div>

      {/* Quiet Scroll-to-Explore Indicator (breathing vertical line, no bounce icon) */}
      <div
        ref={cueRef}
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
