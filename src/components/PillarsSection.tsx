import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowRight, Check, Server, Database, ShieldCheck } from 'lucide-react';
import { PILLARS_COPY } from '../content/homepage';

gsap.registerPlugin(ScrollTrigger, SplitText);

const PILLAR_ICONS = [Server, Database, ShieldCheck];
const PILLAR_IMAGES = [
  '/assets/hero-sovereign-vault.jpg',
  '/assets/hero-data-layers.jpg',
  '/assets/hero-safety-prism.jpg',
];
const PILLAR_IMAGE_POS = ['72% center', '75% center', 'center'];

// Pyramid of three faceted glass tiles: apex, bottom-left, bottom-right (open inverted triangle between).
const TILE_POS = ['left-1/4 top-0', 'left-0 top-1/2', 'left-1/2 top-1/2'];

export function PillarsSection() {
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? null : PILLARS_COPY.items[active];
  const ActiveIcon = active === null ? Server : (PILLAR_ICONS[active] ?? Server);
  const open = active !== null;
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  /*
   * Desktop hover, made calm:
   * - A pillar opens only when the mouse really moves over it, never because the page scrolled
   *   under a resting cursor (browsers report that as a hover too).
   * - It opens after a short dwell and closes only after the pointer has really left the pyramid
   *   and the panel for a moment. Opening reshapes the layout under the cursor, so closing at once
   *   would reopen it again and again.
   */
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const lastScrollAt = useRef(0);
  const lastPointer = useRef({ x: -1, y: -1 });
  useEffect(() => {
    const onScroll = () => {
      lastScrollAt.current = performance.now();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    };
  }, []);
  const hoverPillar = (idx: number, e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return; // touch and pen use tap (onClick)
    const { clientX: x, clientY: y } = e;
    const moved = (e.movementX !== 0 || e.movementY !== 0) && (x !== lastPointer.current.x || y !== lastPointer.current.y);
    lastPointer.current = { x, y };
    // A "move" with no movement, or right after a scroll, is the page moving, not the visitor.
    if (!moved || performance.now() - lastScrollAt.current < 250) return;
    window.clearTimeout(closeTimer.current);
    if (idx === active) {
      window.clearTimeout(openTimer.current);
      return;
    }
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setActive(idx), 120);
  };
  const keepOpen = () => window.clearTimeout(closeTimer.current);
  const leaveGroup = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActive(null), 300);
  };

  // Heading reveal: letters flip up out of a mask, word by word, with a soft blur that clears.
  useLayoutEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.pillars-heading').forEach((el) => {
        const split = SplitText.create(el, { type: 'words,chars', mask: 'words' });
        gsap.from(split.chars, {
          yPercent: 115,
          rotateX: -75,
          opacity: 0,
          filter: 'blur(8px)',
          transformPerspective: 600,
          transformOrigin: '50% 100%',
          duration: 1.1,
          ease: 'expo.out',
          stagger: { each: 0.022, from: 'start' },
          scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="pillars"
      ref={sectionRef}
      className="bg-[linear-gradient(180deg,#F1F5F9_0%,#E2E8F0_100%)] text-[#0F172A] border-y border-slate-300/80 relative overflow-hidden"
    >
      {/* Desktop: glass pyramid is the navigation; its content opens in a panel beside it */}
      <div className="hidden lg:block max-w-site mx-auto px-10 py-28">
        <h2 className="pillars-heading font-display font-semibold tracking-[-0.035em] text-[#0F172A] text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.08] mb-14 text-center">
          {PILLARS_COPY.heading}
        </h2>

        {/* min-h keeps the group's height steady while a pillar is open, so the page below and the
            hover area don't jump; it matches the closed pyramid's own height. */}
        <div
          className="mx-auto flex min-h-[589px] w-fit items-center"
          onPointerEnter={keepOpen}
          onPointerLeave={leaveGroup}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
          }}
        >
          {/* Pyramid: shrinks and slides left while a pillar is open; never hidden */}
          <div
            className={`relative shrink-0 transition-[width] duration-700 ease-expo ${
              open ? 'w-[500px]' : 'w-[680px]'
            }`}
          >
            {/* Atmosphere: soft cobalt glow + faint concentric rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16)_0%,rgba(37,99,235,0.05)_45%,transparent_70%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-400/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cobalt/15"
            />

            <div
              className={`relative aspect-[100/86.6] w-full ${
                open ? '' : 'animate-[pyramidFloat_7s_ease-in-out_infinite]'
              }`}
              role="tablist"
              aria-label="Vancel pillars"
            >
              {PILLARS_COPY.items.map((pillar, idx) => {
                const isActive = idx === active;
                const dim = open && !isActive;
                return (
                  <div
                    key={pillar.id}
                    style={{ transformOrigin: '50% 66.7%' }}
                    className={`absolute ${TILE_POS[idx]} h-1/2 w-1/2 transition-all duration-500 ease-expo ${
                      isActive
                        ? 'z-20 scale-[1.04] [filter:drop-shadow(0_0_1.5px_#60A5FA)_drop-shadow(0_0_16px_rgba(59,130,246,0.6))]'
                        : `z-10 scale-[0.955] [filter:drop-shadow(0_18px_20px_rgba(15,23,42,0.25))] ${
                            dim ? 'opacity-60' : ''
                          }`
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="pillar-panel"
                      onPointerMove={(e) => hoverPillar(idx, e)}
                      onPointerLeave={() => window.clearTimeout(openTimer.current)}
                      onFocus={() => setActive(idx)}
                      onClick={() => setActive(idx)}
                      style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }}
                      className="group relative h-full w-full cursor-pointer overflow-hidden bg-[#0F172A] outline-none focus-visible:brightness-125"
                    >
                      <img
                        src={PILLAR_IMAGES[idx]}
                        alt=""
                        aria-hidden="true"
                        style={{ objectPosition: PILLAR_IMAGE_POS[idx] }}
                        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-expo ${
                          isActive ? 'scale-[1.55]' : 'scale-[1.35] group-hover:scale-[1.45]'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 bg-[linear-gradient(160deg,rgba(37,99,235,0.28)_0%,rgba(15,23,42,0.15)_40%,rgba(15,23,42,0.78)_100%)]`}
                      />
                      <span
                        aria-hidden="true"
                        style={{ animationDelay: `${idx * 1.4}s` }}
                        className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 animate-[tileSheen_6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent"
                      />
                      <span className="absolute inset-x-0 bottom-[11%] flex flex-col items-center gap-1.5 text-white">
                        <span className="text-[11px] font-semibold tracking-[0.26em] text-cobalt-soft">
                          {pillar.number}
                        </span>
                        <span className="px-3 text-center font-display text-lg font-semibold leading-tight tracking-[-0.02em] xl:text-[1.3rem]">
                          {pillar.name}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/70 transition-all duration-300 group-hover:gap-2.5 group-hover:text-white">
                          Explore <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}

              {/* Focal point in the open inverted triangle */}
              <div
                className={`pointer-events-none absolute left-1/2 top-[61%] z-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-opacity duration-500 ${
                  open ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <span className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute h-20 w-20 animate-[markPulse_3.2s_ease-in-out_infinite] rounded-full bg-cobalt/25 blur-xl"
                  />
                  <img
                    src="/assets/vancel-mark-exact.png"
                    alt=""
                    aria-hidden="true"
                    className="relative w-11 drop-shadow-[0_6px_14px_rgba(37,99,235,0.45)]"
                  />
                </span>
                <span className="mt-6 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Hover a pillar
                </span>
              </div>
            </div>
          </div>

          {/* Content panel: opens beside the pyramid, cross-fades between pillars */}
          <div
            id="pillar-panel"
            role="tabpanel"
            aria-live="polite"
            className={`relative shrink-0 overflow-hidden transition-[width,margin,opacity] duration-700 ease-expo ${
              open ? 'ml-10 w-[540px] opacity-100' : 'pointer-events-none ml-0 w-0 opacity-0'
            }`}
          >
            <div className="relative min-h-[470px] w-[540px] overflow-hidden rounded-3xl border border-white/10 bg-[#0F172A] shadow-[0_40px_100px_-24px_rgba(15,23,42,0.65)]">
              {active !== null && (
                <img
                  key={`bg-${active}`}
                  src={PILLAR_IMAGES[active]}
                  alt=""
                  aria-hidden="true"
                  style={{ objectPosition: PILLAR_IMAGE_POS[active] }}
                  className="pointer-events-none absolute inset-0 h-full w-full animate-[pillarIn_600ms_ease-out] object-cover opacity-[0.22] mix-blend-lighten"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0F172A]/40 via-[#0F172A]/78 to-[#0F172A]"
              />
              {current && (
                <article
                  key={current.id}
                  className="relative z-10 flex min-h-[470px] flex-col justify-center p-10 animate-[pillarIn_400ms_cubic-bezier(0.16,1,0.3,1)]"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/40 text-cobalt-light">
                      <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cobalt-soft">
                      {current.number} — {current.name}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#F3F4F6]">
                    {current.headline}
                  </h3>
                  <p className="mt-3 text-base leading-[1.6] text-[#C4CAD6]">{current.description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {current.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm leading-snug text-[#D5DAE3]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-light" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`#${current.id}`}
                    className="group mt-6 inline-flex w-fit items-center gap-2 text-sm font-medium text-[#F3F4F6] transition-colors hover:text-cobalt-light"
                  >
                    <span>{current.linkLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </a>
                </article>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: stacked cards */}
      <div className="lg:hidden py-20 px-6 max-w-site mx-auto">
        <h2 className="pillars-heading font-display font-semibold tracking-[-0.03em] text-[#0F172A] text-[clamp(2rem,4vw,3rem)] leading-[1.08] mb-10">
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
                    <span className="text-xs tracking-widest uppercase text-cobalt-soft">
                      {pillar.number} — {pillar.name}
                    </span>
                    <Icon className="w-4 h-4 text-cobalt-light" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                    {pillar.headline}
                  </h3>
                  <p className="mt-3 text-base leading-[1.6] text-[#C4CAD6]">{pillar.description}</p>
                  <ul className="mt-4 space-y-2">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-[#C4CAD6]">
                        <Check className="w-4 h-4 mt-0.5 shrink-0 text-cobalt-light" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
