import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import StarBorder from '@/components/reactbits/StarBorder';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { PORTFOLIO_COPY, PORTFOLIO_PROJECTS, type PortfolioProject } from '@/content/portfolio';

gsap.registerPlugin(ScrollTrigger, SplitText);

const PROJECTS = PORTFOLIO_PROJECTS;
const N = PROJECTS.length;
/** The arc shows each project twice so it always reads as a full wheel. */
const WHEEL = [...PROJECTS, ...PROJECTS];
const STEP_DEG = 15; // angle between neighbouring cards on the arc
const RADIUS = 1150; // px, distance from a card to the wheel's centre (far below the screen)

/** Signed distance from `i` to `pos` on a loop of length `len`, in [-len/2, len/2). */
const loopDelta = (i: number, pos: number, len: number) => {
  let d = (i - pos) % len;
  if (d < -len / 2) d += len;
  if (d >= len / 2) d -= len;
  return d;
};

/* /portfolio: an arc of project cards that turns as you scroll, with the whole hero taking on the
   colour of the project in focus; then each project in detail. */
export function PortfolioPage() {
  const heroRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const glowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  // Phones and tablets (touch is the only input): swipe left/right to turn the wheel instead of
  // scrolling through a long pinned section. Mouse and trackpad keep scroll-to-turn.
  const [swipeMode] = useState(() => typeof window !== 'undefined' && ScrollTrigger.isTouch === 1);
  const wheelPos = useRef({ pos: 0 });
  const lastDragAt = useRef(0);
  const openTimer = useRef(0);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // The project whose overview is open (hover a card on desktop, tap on touch).
  const [focus, setFocus] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Place the cards on the arc and blend the background colours for a (fractional) position.
  const layout = (pos: number) => {
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const d = loopDelta(i, pos, WHEEL.length);
      const focus = Math.max(0, 1 - Math.abs(d));
      el.style.transform = `translateX(-50%) rotate(${d * STEP_DEG}deg) scale(${0.9 + focus * 0.14})`;
      el.style.opacity = String(Math.max(0, Math.min(1, 4.2 - Math.abs(d))));
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.style.filter = `brightness(${0.62 + focus * 0.38})`;
    });
    glowRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = String(Math.max(0, 1 - Math.abs(loopDelta(i, pos, N))));
    });
  };

  // Scroll turns the wheel (pinned), eased so it glides rather than ticks.
  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (reducedMotion) {
      layout(0);
      return;
    }
    const ctx = gsap.context(() => {
      const state = { pos: 0 };
      layout(0);
      if (!swipeMode) gsap.to(state, {
        pos: N - 1,
        ease: 'none',
        onUpdate: () => {
          layout(state.pos);
          setActive(((Math.round(state.pos) % N) + N) % N);
        },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: `+=${(N - 1) * 70}%`,
          pin: true,
          scrub: 0.9,
          // On touch, wait for a flick's glide to die out before snapping, so the two don't fight.
          snap: { snapTo: 1 / (N - 1), duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut', delay: ScrollTrigger.isTouch === 1 ? 0.25 : 0.08 },
        },
      });

      const split = SplitText.create(headingRef.current!, { type: 'words', mask: 'words' });
      gsap
        .timeline({ delay: 0.1 })
        .from(split.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.06 })
        .from('.pf-fade', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, '-=0.6')
        .from(
          '.pf-wheel',
          { yPercent: 40, opacity: 0, rotate: 12, duration: 1.4, ease: 'expo.out', transformOrigin: '50% 100%' },
          '-=0.9'
        );
    }, hero);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Swipe mode: turn the wheel by whole cards.
  const renderWheel = () => {
    const pos = wheelPos.current.pos;
    layout(pos);
    setActive(((Math.round(pos) % N) + N) % N);
  };
  const turnTo = (target: number) => {
    gsap.to(wheelPos.current, {
      pos: target,
      duration: reducedMotion ? 0 : 0.6,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: renderWheel,
    });
  };

  // Swipe mode: the cards follow a sideways swipe on the wheel, then settle on the nearest card
  // (a quick flick moves on to the next one). Up/down swipes still scroll the page.
  useEffect(() => {
    const wheel = wheelRef.current;
    if (!swipeMode || !wheel) return;
    const state = wheelPos.current;
    let startX = 0;
    let startY = 0;
    let startPos = 0;
    let lastX = 0;
    let lastT = 0;
    let vx = 0;
    let lock: 'x' | 'y' | null = null;
    let tracking = false;
    const step = () => Math.max(110, Math.min(200, wheel.clientWidth * 0.45)); // px per card

    const onStart = (e: TouchEvent) => {
      tracking = e.touches.length === 1 && wheel.contains(e.target as Node);
      if (!tracking) return;
      gsap.killTweensOf(state);
      startX = lastX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startPos = state.pos;
      lastT = performance.now();
      vx = 0;
      lock = null;
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!tracking || !t) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!lock) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (lock !== 'x') return;
      // A sideways swipe belongs to the wheel: keep the page still.
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now > lastT) vx = (t.clientX - lastX) / (now - lastT);
      lastX = t.clientX;
      lastT = now;
      state.pos = startPos - dx / step();
      renderWheel();
    };
    const onEnd = () => {
      tracking = false;
      if (lock !== 'x') return;
      lock = null;
      lastDragAt.current = performance.now();
      const projected = state.pos - (vx * 160) / step();
      const target = Math.round(Math.max(state.pos - 1, Math.min(state.pos + 1, projected)));
      turnTo(target);
    };

    // Listen on window in the capture phase: GSAP's touch scrolling takes sideways drags at the
    // document level, so the wheel must see them first.
    const cap = { capture: true };
    window.addEventListener('touchstart', onStart, { capture: true, passive: true });
    window.addEventListener('touchmove', onMove, { capture: true, passive: false });
    window.addEventListener('touchend', onEnd, cap);
    window.addEventListener('touchcancel', onEnd, cap);
    return () => {
      window.removeEventListener('touchstart', onStart, cap);
      window.removeEventListener('touchmove', onMove, cap);
      window.removeEventListener('touchend', onEnd, cap);
      window.removeEventListener('touchcancel', onEnd, cap);
      gsap.killTweensOf(state);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swipeMode, reducedMotion]);

  // Hover opens after a short dwell so sweeping the pointer across the arc doesn't flash panels.
  const hoverCard = (p: PortfolioProject) => {
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setFocus(p), 160);
  };
  const leaveCard = () => window.clearTimeout(openTimer.current);
  const closeFocus = () => {
    window.clearTimeout(openTimer.current);
    setFocus(null);
  };

  // Close on Escape, and as soon as the visitor scrolls on (the wheel keeps turning underneath).
  // On touch, a swipe on the panel itself is reading (it scrolls the panel), not leaving.
  useEffect(() => {
    if (!focus || swipeMode) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeFocus();
    const onScroll = () => closeFocus();
    const onTouchMove = (e: TouchEvent) => {
      if (dialogRef.current?.contains(e.target as Node)) return;
      closeFocus();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onScroll, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onScroll);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [focus, swipeMode]);

  // Swipe mode, project open: the ✕ button or a tap outside closes it, and so do
  // - a swipe down while the panel is at its top (like closing a sheet),
  // - scrolling the page away from it.
  // A sideways swipe moves to the next / previous project (the wheel turns along behind).
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!focus || !swipeMode || !overlay) return;
    let startX = 0;
    let startY = 0;
    let atTop = true;
    let lock: 'x' | 'down' | 'up' | null = null;
    let done = false;
    let tracking = false;
    const openY = window.scrollY;

    const onStart = (e: TouchEvent) => {
      tracking = e.touches.length === 1 && overlay.contains(e.target as Node);
      if (!tracking) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      atTop = overlay.scrollTop <= 0;
      lock = null;
      done = false;
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!tracking || !t || done) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!lock) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        lock = Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 ? 'down' : 'up';
      }
      if (lock === 'x') {
        e.preventDefault();
        if (Math.abs(dx) > 60) {
          done = true;
          const dir = dx < 0 ? 1 : -1;
          const idx = PROJECTS.findIndex((p) => p.id === focus.id);
          setFocus(PROJECTS[(idx + dir + N) % N]);
          overlay.scrollTop = 0;
          turnTo(Math.round(wheelPos.current.pos) + dir);
        }
      } else if (lock === 'down' && atTop && overlay.scrollTop <= 0 && dy > 90) {
        done = true;
        closeFocus();
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeFocus();
    const onScroll = () => Math.abs(window.scrollY - openY) > 120 && closeFocus();

    const cap = { capture: true };
    window.addEventListener('touchstart', onStart, { capture: true, passive: true });
    window.addEventListener('touchmove', onMove, { capture: true, passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart, cap);
      window.removeEventListener('touchmove', onMove, cap);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, swipeMode]);

  const current = PROJECTS[active];

  return (
    <div className="bg-[#05070B] text-white">
      <Navbar variant="page" />
      <main>
        {/* Hero: the project wheel */}
        <section ref={heroRef} className="relative h-[100dvh] min-h-[640px] overflow-hidden">
          {/* One colour field per project; they cross-fade as the wheel turns */}
          {PROJECTS.map((p, i) => (
            <div
              key={p.id}
              ref={(el) => {
                glowRefs.current[i] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: i === 0 ? 1 : 0,
                background: `radial-gradient(90% 70% at 15% 0%, ${p.accent} 0%, transparent 62%), radial-gradient(55% 45% at 50% 88%, ${p.accent}99 0%, transparent 70%), radial-gradient(70% 60% at 100% 100%, ${p.accent}88 0%, transparent 65%), linear-gradient(180deg, #0B1020 0%, #05070B 100%)`,
              }}
            />
          ))}
          {/* Film grain + vignette so the colour reads as light, not paint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
            }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_45%,transparent_40%,rgba(0,0,0,0.55)_100%)]" />

          {/* Heading */}
          <div className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[max(7.5rem,15vh)] text-center">
            <p className="pf-fade mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-white/70">
              {PORTFOLIO_COPY.eyebrow}
            </p>
            <h1
              ref={headingRef}
              className="text-balance text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
            >
              {PORTFOLIO_COPY.heading}
            </h1>
            <p className="pf-fade mx-auto mt-5 max-w-[560px] text-sm leading-relaxed text-white/70 md:text-base">
              {PORTFOLIO_COPY.intro}
            </p>
          </div>

          {/* The wheel */}
          <div
            ref={wheelRef}
            className="pf-wheel absolute inset-x-0 bottom-0 top-[55%] z-10"
            style={swipeMode ? { touchAction: 'pan-y' } : undefined}
          >
            {WHEEL.map((p, i) => (
              <button
                key={`${p.id}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                onClick={() => {
                  // A swipe that ends on a card is a turn, not a tap.
                  if (performance.now() - lastDragAt.current < 350) return;
                  setFocus(p);
                }}
                onPointerEnter={(e) => e.pointerType === 'mouse' && hoverCard(p)}
                onPointerLeave={leaveCard}
                onFocus={() => setFocus(p)}
                aria-label={`${p.title}: open project overview`}
                tabIndex={i < N ? 0 : -1}
                className="group absolute left-1/2 top-0 h-[min(330px,38vh)] w-[min(240px,27vh)] overflow-hidden rounded-[26px] border border-white/15 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] will-change-transform"
                style={{ transformOrigin: `50% ${RADIUS}px` }}
              >
                <img src={p.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 35%, ${p.accent}cc 78%, #05070B 100%)` }} />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
                  {p.sector}
                </span>
                <span className="absolute inset-x-4 bottom-4 block">
                  <span className="block text-[15px] font-semibold leading-snug text-white">{p.title}</span>
                  <span className="mt-1 block text-xs text-white/70">{p.client}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#0F172A]">
                    View project <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </span>
              </button>
            ))}
          </div>

          {/* Project overview: hovered card expands on the left, overview on the right, the rest blurs */}
          <div
            ref={overlayRef}
            aria-hidden={!focus}
            className={`absolute inset-0 z-30 flex justify-center overflow-y-auto overscroll-contain px-6 ${swipeMode ? 'pt-36' : 'pt-24'} pb-10 transition-[opacity,backdrop-filter] duration-500 ease-out ${
              focus ? 'pointer-events-auto opacity-100 backdrop-blur-xl' : 'pointer-events-none opacity-0 backdrop-blur-0'
            } bg-[#05070B]/55`}
            onClick={(e) => e.target === e.currentTarget && closeFocus()}
          >
            {focus && (
              <div
                key={focus.id}
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label={focus.title}
                onPointerLeave={(e) => e.pointerType === 'mouse' && closeFocus()}
                className="my-auto grid w-full max-w-[1080px] items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14"
              >
                {/* Expanded card */}
                <div className="pf-pop-card relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[32px] border border-white/15 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.8)]">
                  <img src={focus.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 40%, ${focus.accent}d9 82%, #05070B 100%)` }} />
                  <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
                    {focus.sector}
                  </span>
                  <div className="absolute inset-x-6 bottom-6">
                    <p className="text-sm text-white/75">{focus.client}</p>
                    <p className="mt-1 text-2xl font-semibold leading-tight">{focus.title}</p>
                  </div>
                </div>

                {/* Overview */}
                <div className="text-left">
                  <p className="pf-pop-line text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: '#93C5FD' }}>
                    Project overview
                  </p>
                  <h2 className="pf-pop-line mt-4 text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
                    {focus.title}
                  </h2>
                  <dl className="mt-7 space-y-5 text-[15px] leading-relaxed">
                    <div className="pf-pop-line">
                      <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/50">The challenge</dt>
                      <dd className="text-white/85">{focus.challenge}</dd>
                    </div>
                    <div className="pf-pop-line">
                      <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/50">What we built</dt>
                      <dd className="text-white/85">{focus.built}</dd>
                    </div>
                  </dl>
                  <ul className="pf-pop-line mt-6 flex flex-wrap gap-2">
                    {focus.pillars.map((t) => (
                      <li key={t} className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs font-medium text-white/90">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="pf-pop-line mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={'/contact'}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-transform hover:-translate-y-0.5"
                    >
                      Discuss a similar project <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button type="button" onClick={closeFocus} className="touch-target relative text-sm font-medium text-white/70 hover:text-white">
                      Close
                    </button>
                  </div>
                  <p className="pf-pop-line mt-8 max-w-[46ch] text-xs leading-relaxed text-white/45">{PORTFOLIO_COPY.note}</p>
                </div>
              </div>
            )}
          </div>

          {swipeMode && (
            <button
              type="button"
              onClick={closeFocus}
              aria-label="Close project overview"
              tabIndex={focus ? 0 : -1}
              className={`absolute right-5 top-[5.5rem] z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-opacity duration-300 ${
                focus ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          {/* Focus readout + progress */}
          <div className="absolute inset-x-0 bottom-6 z-20 mx-auto flex max-w-[1180px] items-end justify-between px-6 text-xs text-white/70">
            <p aria-live="polite" className="hidden sm:block">
              <span className="font-semibold text-white">{String(active + 1).padStart(2, '0')}</span> / {String(N).padStart(2, '0')}
              <span className="mx-2 text-white/30">·</span>
              {current.sector}
            </p>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {PROJECTS.map((p, i) => (
                <span
                  key={p.id}
                  className={`h-1 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-white' : 'w-3 bg-white/30'}`}
                />
              ))}
            </div>
            <p className="hidden items-center gap-2 sm:flex">
              {swipeMode ? 'Swipe to turn' : 'Scroll to turn'} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </p>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="relative overflow-hidden px-6 py-28 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_100%,rgba(37,99,235,0.2),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-[720px]">
            <h2 className="text-[clamp(2rem,4.5vw,3.2rem)] font-semibold tracking-[-0.025em]">
              {PORTFOLIO_COPY.cta.heading}
            </h2>
            <p className="mx-auto mt-5 max-w-[520px] text-slate-300">{PORTFOLIO_COPY.cta.body}</p>
            <div className="mt-9 flex justify-center">
              <StarBorder
                as="a"
                href={'/contact'}
                theme="light"
                color="#2563EB"
                radius={999}
                duration={5}
                hover="brighten"
                clickPulse={false}
              >
                <span className="inline-flex items-center gap-2 px-2 font-medium">
                  Request a private AI assessment <ArrowUpRight className="h-4 w-4" />
                </span>
              </StarBorder>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
