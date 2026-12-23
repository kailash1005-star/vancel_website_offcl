import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight } from 'lucide-react';
import { TEAM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
// three.js + physics load in their own chunk, so the page text paints before they arrive.
const Lanyard = lazy(() => import('./reactbits/Lanyard'));
import { buildCardArt } from './teamCardArt';
import { whenIntroClockDone } from './intro/clock';
import { renderPixelRatio } from '../lib/renderQuality';

gsap.registerPlugin(ScrollTrigger, SplitText);

type CardArt = { front: string; back: string; strap: string };

/*
 * The card artwork is drawn once per visit and kept here, so the section can show it (and start
 * the 3D cards) straight away whenever it mounts: after a page switch, or a jump from the "Team"
 * link, nothing has to be redrawn. warmTeamCards() starts this early, in idle time.
 */
const artCache: CardArt[] = [];
const artListeners = new Set<() => void>();
let artRun: Promise<void> | null = null;
function buildAllArt() {
  if (!artRun) {
    artRun = (async () => {
      while (artCache.length < TEAM_COPY.members.length) {
        artCache.push(await buildCardArt(TEAM_COPY.members[artCache.length]));
        artListeners.forEach((cb) => cb());
      }
    })().catch(() => {
      artRun = null; // try again next time
    });
  }
  return artRun;
}
const onIdle = (cb: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(cb, { timeout: 2000 });
  else setTimeout(cb, 200);
};
/** Fetch the 3D card code (large screens) and draw the card artwork in idle time, ahead of need. */
export function warmTeamCards() {
  onIdle(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) import('./reactbits/Lanyard').catch(() => undefined);
    buildAllArt();
  });
}

// Horizontal lanyard positions (fraction of the canvas width) for a row of 1, 2 or 3 cards.
const ANCHORS_BY_COUNT: Record<number, number[]> = { 1: [0.5], 2: [0.385, 0.615], 3: [0.27, 0.5, 0.73] };

export function TeamSection({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const Heading = standalone ? 'h1' : 'h2';
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [art, setArt] = useState<CardArt[] | null>(() => (artCache.length ? [...artCache] : null));
  // The text animates first; the heavy WebGL lanyards start only once it has finished.
  const [textDone, setTextDone] = useState(false);
  // How many lanyards are mounted. They come in one at a time so their start-up work
  // (three.js scene, shader compile, physics) never lands in the same frame.
  const [mounted, setMounted] = useState(0);
  const [wide, setWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  const GroupHeading = standalone ? 'h2' : 'h3';
  const groupRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // On desktop the three lanyards share a full-width overlay so a dragged card can go anywhere.
  // The canvases ignore the pointer themselves; window-level mouse events are forwarded to each
  // canvas, and each one only reacts when the pointer is actually over its own card.
  useEffect(() => {
    if (!wide || !art) return;
    const forward = (e: PointerEvent) => {
      if (!e.isTrusted || e.pointerType === 'touch') return;
      const section = sectionRef.current;
      if (!section) return;
      const target = e.target as Element | null;
      if (target instanceof HTMLCanvasElement && target.closest('[data-team-overlay]')) return; // captured: handled natively
      const canvases = section.querySelectorAll<HTMLCanvasElement>('[data-team-overlay] canvas');
      canvases.forEach((c) => c.dispatchEvent(new PointerEvent(e.type, e)));
      if (e.type === 'pointermove' || e.type === 'pointerdown') {
        const cursor = Array.from(canvases).find((c) => c.style.cursor)?.style.cursor ?? '';
        document.body.style.cursor = cursor;
      }
    };
    const types = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const;
    types.forEach((t) => window.addEventListener(t, forward));
    return () => {
      types.forEach((t) => window.removeEventListener(t, forward));
      document.body.style.cursor = '';
    };
  }, [wide, art]);


  // Is the section close? The 3D cards mount only then (on the homepage, well ahead of arrival).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: standalone ? '600px 0px' : '150% 0px' }
    );
    io.observe(el);
    // Backup check: an instant jump straight to the section (the "Team" link) can slip past the
    // observer, so also look on scroll, and shortly after mounting.
    let raf = 0;
    const check = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      const margin = standalone ? 600 : h * 1.5;
      if (r.top < h + margin && r.bottom > -margin) {
        setNear(true);
        stop();
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const timers = [300, 1000, 2500].map((t) => window.setTimeout(check, t));
    window.addEventListener('scroll', onScroll, { passive: true });
    function stop() {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      timers.forEach((t) => window.clearTimeout(t));
      if (raf) cancelAnimationFrame(raf);
    }
    return stop;
  }, [standalone]);

  // Prepare early and quietly: fetch the 3D card code and draw the card artwork during idle time,
  // so nothing heavy happens while the visitor scrolls. On the homepage this starts once the
  // intro has handed over to the hero; on the team page, once the heading has played.
  const [prepare, setPrepare] = useState(false);
  useEffect(() => {
    if (standalone) {
      if (textDone) setPrepare(true);
      return;
    }
    const go = () => setPrepare(true);
    window.addEventListener('vancel:intro-done', go, { once: true });
    const stopClock = whenIntroClockDone(go);
    if (near) go(); // safety net: never wait if the visitor is already close
    return () => {
      window.removeEventListener('vancel:intro-done', go);
      stopClock();
    };
  }, [standalone, textDone, near]);

  useEffect(() => {
    if (!prepare) return;
    // One card at a time, publishing each as it is ready, so six cards never block the page at once.
    // Cards drawn earlier in the visit (see warmTeamCards) are shown at once.
    const publish = () => setArt(artCache.length ? [...artCache] : null);
    artListeners.add(publish);
    publish();
    // Only large screens use the 3D lanyards; smaller screens show the art as 2D cards.
    if (window.matchMedia('(min-width: 1024px)').matches) import('./reactbits/Lanyard').catch(() => undefined);
    buildAllArt();
    return () => {
      artListeners.delete(publish);
    };
  }, [prepare]);

  // Mount the lanyards one at a time, in idle moments while the visitor is not scrolling, starting
  // well before the section arrives. Their start-up work never lands in the middle of a scroll.
  const lastScrollRef = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      lastScrollRef.current = performance.now();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!art || !near || mounted >= art.length) return;
    let handle = 0;
    let timer = 0;
    let cancelled = false;
    const tryMount = () => {
      if (cancelled) return;
      // Still scrolling? Wait for a quiet moment.
      if (performance.now() - lastScrollRef.current < 220) {
        timer = window.setTimeout(tryMount, 160);
        return;
      }
      setMounted((n) => n + 1);
    };
    if (typeof window.requestIdleCallback === 'function') {
      handle = window.requestIdleCallback(tryMount, { timeout: 1200 });
    } else {
      timer = window.setTimeout(tryMount, mounted === 0 ? 0 : 200);
    }
    return () => {
      cancelled = true;
      if (handle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(handle);
      window.clearTimeout(timer);
    };
  }, [art, near, mounted]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !headingRef.current) {
      setTextDone(true);
      return;
    }
    const section = sectionRef.current;
    let ctx: gsap.Context | null = null;
    let cancelled = false;

    // Split only once the web font is in, so the words don't re-wrap mid-animation.
    const start = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const split = SplitText.create(headingRef.current!, { type: 'words', mask: 'words' });
        gsap.set(headingRef.current, { autoAlpha: 1 });
        // On its own page the intro plays straight away; on the homepage it waits for scroll.
        const trigger = standalone
          ? undefined
          : { trigger: section, start: 'top 72%', once: true };

        const tl = gsap.timeline({
          defaults: { ease: 'expo.out', force3D: true },
          delay: standalone ? 0.12 : 0,
          scrollTrigger: trigger,
          onComplete: () => setTextDone(true),
        });
        tl.from(split.words, { yPercent: 110, duration: 1.1, stagger: 0.06 })
          .from('.team-fade', { y: 22, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, 0.35)
          .from('.team-value', { y: 22, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 0.5);

        return () => split.revert();
      }, section);
    };

    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 500))]).then(start);

    // Safety net: never leave the cards waiting if something stops the timeline.
    const fallback = window.setTimeout(() => setTextDone(true), 2500);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      ctx?.revert();
    };
  }, [reducedMotion, standalone]);

  return (
    <section
      id="team"
      ref={sectionRef}
      className={`${reducedMotion ? '' : 'team-anim '}relative overflow-hidden border-t border-slate-300/70 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(37,99,235,0.1),transparent_70%),linear-gradient(180deg,#F8FAFC_0%,#E8EEF6_100%)] pb-24 text-[#0F172A] md:pb-32 ${standalone ? 'min-h-screen pt-40 md:pt-48' : 'pt-24 md:pt-32'}`}
    >
      {/* Faint architectural grid for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000,transparent)]"
      />

      <div className="relative mx-auto max-w-site px-6 md:px-10">
        <div className="mx-auto max-w-[760px] text-center">
          <Heading
            ref={headingRef}
            style={reducedMotion ? undefined : { visibility: 'hidden' }}
            className="font-display text-[clamp(2.25rem,4.4vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.035em]"
          >
            {TEAM_COPY.heading}
          </Heading>
          <p className="team-fade mx-auto mt-5 max-w-[62ch] text-lg leading-[1.65] text-slate-600">
            {TEAM_COPY.intro}
          </p>
        </div>

        {/* ID cards hanging from lanyards (drag, swing and click to flip), grouped by team */}
        {TEAM_COPY.groups.map((group, gi) => {
          const start = TEAM_COPY.groups.slice(0, gi).reduce((n, g) => n + g.members.length, 0);
          const count = group.members.length;
          return (
            <div
              key={group.title}
              ref={(el) => {
                groupRefs.current[gi] = el;
              }}
              data-group={gi}
            >
              <GroupHeading className="team-fade mt-14 text-center font-display text-2xl font-semibold tracking-[-0.02em] first:mt-6">
                {group.title}
              </GroupHeading>
              <span aria-hidden="true" className="team-fade mx-auto mt-3 block h-[2px] w-10 bg-cobalt" />
              <div className="relative">
                {wide ? (
                  <>
                    {/* Layout placeholders keep the original space; the cards themselves live in the overlay */}
                    <ul
                      className="mx-auto mt-6 grid h-[520px] max-w-[1100px] gap-2"
                      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
                    >
                      {group.members.map((m) => (
                        <li key={m.name}>
                          <span className="sr-only">
                            {m.name}, {m.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {/* Full-width, transparent overlay: cards follow the cursor anywhere in the section */}
                    <div
                      data-team-overlay
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-6 z-20 h-[900px] w-screen -translate-x-1/2 [&_canvas]:pointer-events-none"
                    >
                      {group.members.map((m, j) => {
                        const idx = start + j;
                        const card = art?.[idx];
                        const live3d = !!card && idx < mounted;
                        const left = `${(ANCHORS_BY_COUNT[count]?.[j] ?? 0.5) * 100}%`;
                        return (
                          <div key={m.name} className="contents">
                            <HangingCardStandIn front={card?.front} left={left} hidden={live3d} />
                            {live3d && (
                          <div
                            className="team-lanyard-in absolute inset-y-0 w-[760px] -translate-x-1/2"
                            style={{ left }}
                          >
                            <Suspense fallback={null}>
                              <Lanyard
                                frontImage={card.front}
                                backImage={card.back}
                                strapImage={card.strap}
                                maxPixelRatio={Math.min(renderPixelRatio(), 1.5)}
                                cornerRadius={0.15}
                                gravity={0.6}
                                size={0.4}
                                strapLength={0}
                                strapWidth={0.7}
                                metal="silver"
                                finish="glossy"
                                breeze={0.2}
                                intro={false}
                              />
                            </Suspense>
                          </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  /* Phones and tablets: the same ID-card art as light 2D cards that sway on their
                     straps and flip on tap (no 3D engine, so it stays smooth on any device). */
                  <ul
                    className={`mx-auto mt-8 flex max-w-[1100px] snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-6 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:gap-6 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden ${
                      count === 1 ? 'justify-center sm:grid-cols-1' : count === 2 ? 'px-[max(1.5rem,calc(50%-130px))] sm:grid-cols-2' : 'px-[max(1.5rem,calc(50%-130px))] sm:grid-cols-3'
                    }`}
                  >
                    {group.members.map((m, j) => {
                      const idx = start + j;
                      return (
                        <li key={m.name} className="flex shrink-0 snap-center justify-center sm:w-full">
                          <FlipCard
                            label={`${m.name}, ${m.role}`}
                            front={art?.[idx]?.front}
                            back={art?.[idx]?.back}
                            delay={idx * 0.35}
                          />
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
        <p className="team-fade -mt-2 text-center text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
          {wide ? 'Drag, swing or click a card to flip it' : 'Tap a card to flip it'}
        </p>

        {/* Values strip */}
        <ul className="team-values mx-auto mt-12 grid max-w-[1100px] grid-cols-1 divide-y divide-slate-300 border-y border-slate-300 md:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0">
          {TEAM_COPY.values.map((v) => (
            <li
              key={v.title}
              className="team-value group relative px-2 py-7 transition-colors duration-500 hover:bg-white/60 md:px-10"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-cobalt transition-transform duration-700 ease-expo group-hover:scale-x-100" />
              <p className="font-display text-2xl font-semibold tracking-[-0.02em]">{v.title}</p>
              <p className="mt-2 text-base leading-[1.6] text-slate-600">{v.body}</p>
            </li>
          ))}
        </ul>

        {/* Careers hook */}
        <div className="team-fade mt-10 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-6">
          <p className="text-lg text-slate-700">{TEAM_COPY.careers}</p>
          <a
            href="/contact"
            className="zone-invert-btn group inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-cobalt hover:shadow-[0_12px_30px_-8px_rgba(37,99,235,0.6)]"
          >
            <span>{TEAM_COPY.careersLink}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}

/** A hanging ID card for small screens: sways gently and flips on tap. */
function FlipCard({ label, front, back, delay }: { label: string; front?: string; back?: string; delay: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="team-sway flex flex-col items-center sm:w-full" style={{ animationDelay: `${-delay}s` }}>
      {/* strap */}
      <span aria-hidden="true" className="h-14 w-6 rounded-b-sm bg-gradient-to-b from-[#1E3A8A] to-[#2563EB] shadow-inner" />
      <span aria-hidden="true" className="-mt-1 h-3 w-8 rounded-sm bg-gradient-to-b from-slate-300 to-slate-400 shadow" />
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={`${label}. Tap to flip the card.`}
        aria-pressed={flipped}
        className="relative mt-1 aspect-[1024/1440] w-[230px] [perspective:1000px] focus-visible:outline-none sm:w-[min(100%,240px)]"
      >
        <span
          className="absolute inset-0 transition-transform duration-700 ease-expo [transform-style:preserve-3d]"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}
        >
          <span className="absolute inset-0 overflow-hidden rounded-[18px] bg-[#0F172A] shadow-[0_24px_50px_-20px_rgba(15,23,42,0.55)] [backface-visibility:hidden]">
            {front ? <img src={front} alt="" className="h-full w-full object-cover" /> : <span className="block h-full w-full animate-pulse bg-slate-200" />}
          </span>
          <span className="absolute inset-0 overflow-hidden rounded-[18px] bg-[#0F172A] shadow-[0_24px_50px_-20px_rgba(15,23,42,0.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            {back && <img src={back} alt="" className="h-full w-full object-cover" />}
          </span>
        </span>
      </button>
    </div>
  );
}

/**
 * Desktop stand-in for a 3D lanyard card while it sets up: the same card art hanging from a
 * strap, in the same place. Fades out as the live 3D card fades in over it.
 */
function HangingCardStandIn({ front, left, hidden }: { front?: string; left: string; hidden: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center transition-opacity duration-[900ms] ease-out"
      style={{ left, opacity: hidden ? 0 : 1 }}
    >
      <span className="h-[112px] w-9 rounded-b-sm bg-gradient-to-b from-[#0F172A] to-[#1E3A8A] shadow-inner ring-1 ring-[#2563EB]/40" />
      <span className="-mt-1 h-4 w-12 rounded-sm bg-gradient-to-b from-slate-300 to-slate-400 shadow" />
      <span className="mt-1 block aspect-[1024/1440] w-[255px] overflow-hidden rounded-[16px] bg-[#0F172A] shadow-[0_28px_60px_-24px_rgba(15,23,42,0.55)]">
        {front ? (
          <img src={front} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="block h-full w-full animate-pulse bg-gradient-to-b from-[#1E293B] to-[#E2E8F0]" />
        )}
      </span>
    </div>
  );
}
