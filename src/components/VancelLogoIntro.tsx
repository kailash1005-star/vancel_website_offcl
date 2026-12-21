import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';
import PatternWaves from './PatternWaves';

const WORDMARK_LETTERS = ['V', 'A', 'N', 'C', 'E', 'L'] as const;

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
  const markRef = useRef<HTMLImageElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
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

      // 3. Counter-motion: Exact Vancel emblem glides left -> center and locks upright
      if (markRef.current) {
        tl.fromTo(
          markRef.current,
          { x: '-32vw', rotate: -24, scale: 0.82, opacity: 0 },
          { x: '0vw', rotate: 0, scale: 1, opacity: 1, duration: 1.35, ease: 'expo.out' },
          0.25
        );
      }

      // 4. Right-to-left kinetic letter sweep (echoes the 3D running marquee motion)
      tl.fromTo(
        '.vancel-kinetic-letter',
        { x: '85vw', skewX: -14, opacity: 0 },
        {
          x: '0vw',
          skewX: 0,
          opacity: 1,
          duration: 1.15,
          stagger: 0.085,
          ease: 'expo.out',
        },
        0.55
      );

      // 5. Cobalt hairline slices right -> left + slogan glides in from right
      if (ruleRef.current) {
        tl.fromTo(
          ruleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.8, ease: 'power3.inOut' },
          1.75
        );
      }
      if (sloganRef.current) {
        tl.fromTo(
          sloganRef.current,
          { x: 42, opacity: 0, letterSpacing: '0.42em' },
          { x: 0, opacity: 1, letterSpacing: '0.30em', duration: 0.95, ease: 'expo.out' },
          1.95
        );
      }

      // 6. Calm Scroll-to-Explore cue arrives
      if (cueRef.current) {
        tl.fromTo(
          cueRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          2.65
        );
      }

      // Soften datum crosshairs once lockup completes
      if (datumHRef.current) {
        tl.to(datumHRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, 2.6);
      }
      if (datumVRef.current) {
        tl.to(datumVRef.current, { opacity: 0.25, duration: 0.9, ease: 'power2.out' }, 2.6);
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

      {/* Center Brand Lockup — Exact Vancel Mark + Kinetic Right-to-Left Michroma Wordmark */}
      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-[920px]">
        <img
          ref={markRef}
          src="/assets/vancel-mark-exact.png"
          alt="Vancel mark"
          className="w-[148px] sm:w-[178px] md:w-[200px] h-auto object-contain brightness-[1.7] contrast-[1.08] drop-shadow-[0_18px_42px_rgba(37,99,235,0.35)] will-change-transform"
        />

        <div
          className="mt-8 sm:mt-9 w-full flex items-center justify-center"
          aria-label="VANCEL"
        >
          <span
            style={{ fontFamily: "'Michroma', 'Space Grotesk', system-ui, sans-serif" }}
            className="inline-flex items-center text-[clamp(2rem,5.4vw,3.8rem)] font-normal tracking-[0.28em] pl-[0.28em] leading-none text-[#F3F4F6] uppercase"
          >
            {WORDMARK_LETTERS.map((ch) => (
              <span key={ch} className="vancel-kinetic-letter inline-block will-change-transform">
                {ch}
              </span>
            ))}
          </span>
        </div>

        {/* Precision cobalt-to-slate hairline (slices right -> left) */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          className="mt-7 h-px w-28 sm:w-36 bg-gradient-to-l from-cobalt-soft via-white/50 to-transparent origin-right"
        />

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
