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
import { navHref } from '../lib/nav';

gsap.registerPlugin(ScrollTrigger, SplitText);

type CardArt = { front: string; back: string; strap: string };

// Horizontal lanyard positions (fraction of the canvas width) for a row of 1, 2 or 3 cards.
const ANCHORS_BY_COUNT: Record<number, number[]> = { 1: [0.5], 2: [0.385, 0.615], 3: [0.27, 0.5, 0.73] };

export function TeamSection({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const Heading = standalone ? 'h1' : 'h2';
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [art, setArt] = useState<CardArt[] | null>(null);
  // The text animates first; the heavy WebGL lanyards start only once it has finished.
  const [textDone, setTextDone] = useState(false);
  // How many lanyards are mounted. They come in one at a time so their start-up work
  // (three.js scene, shader compile, physics) never lands in the same frame.
  const [mounted, setMounted] = useState(0);
  const [wide, setWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  const GroupHeading = standalone ? 'h2' : 'h3';
  // Only the rows near the viewport run their WebGL lanyards; the rest are released, so six
  // canvases never compete for GPU memory at once.
  const [live, setLive] = useState<boolean[]>(() => TEAM_COPY.groups.map(() => false));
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

  useEffect(() => {
    const els = groupRefs.current.filter((el): el is HTMLDivElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        setLive((prev) => {
          const next = [...prev];
          entries.forEach((e) => {
            next[Number((e.target as HTMLElement).dataset.group)] = e.isIntersecting;
          });
          return next;
        });
      },
      { rootMargin: '120px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mount the WebGL lanyards only when the section is close to the viewport.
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
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Build the card art while the browser is idle, after the text has played.
  useEffect(() => {
    if (!near || !textDone) return;
    let alive = true;
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(cb, { timeout: 600 });
      else setTimeout(cb, 60);
    };
    // One card at a time, publishing each as it is ready, so six cards never block the page at once.
    idle(async () => {
      const done: CardArt[] = [];
      for (const m of TEAM_COPY.members) {
        const card = await buildCardArt(m);
        if (!alive) return;
        done.push(card);
        setArt([...done]);
      }
    });
    return () => {
      alive = false;
    };
  }, [near, textDone]);

  // Mount the lanyards one by one.
  useEffect(() => {
    if (!art || mounted >= art.length) return;
    const t = window.setTimeout(() => setMounted((n) => n + 1), mounted === 0 ? 0 : 260);
    return () => window.clearTimeout(t);
  }, [art, mounted]);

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
                        if (!card || idx >= mounted || !live[gi]) return null;
                        return (
                          <div
                            key={m.name}
                            className="team-lanyard-in absolute inset-y-0 w-[760px] -translate-x-1/2"
                            style={{ left: `${(ANCHORS_BY_COUNT[count]?.[j] ?? 0.5) * 100}%` }}
                          >
                            <Suspense fallback={null}>
                              <Lanyard
                                frontImage={card.front}
                                backImage={card.back}
                                strapImage={card.strap}
                                maxPixelRatio={1.5}
                                cornerRadius={0.15}
                                gravity={0.6}
                                size={0.4}
                                strapLength={0}
                                strapWidth={0.7}
                                metal="silver"
                                finish="glossy"
                                breeze={0.2}
                              />
                            </Suspense>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <ul
                    className={`mx-auto mt-6 grid gap-2 ${count === 1 ? 'max-w-[520px] grid-cols-1' : 'max-w-[1100px] grid-cols-1 sm:grid-cols-2'}`}
                  >
                    {group.members.map((m, j) => {
                      const idx = start + j;
                      const card = art?.[idx];
                      return (
                        <li key={m.name} className="relative h-[460px] sm:h-[520px]">
                          <span className="sr-only">
                            {m.name}, {m.role}
                          </span>
                          {card && idx < mounted && live[gi] && (
                            <div className="team-lanyard-in absolute inset-0">
                              <Suspense fallback={null}>
                                <Lanyard
                                  frontImage={card.front}
                                  backImage={card.back}
                                  strapImage={card.strap}
                                  cornerRadius={0.15}
                                  gravity={0.6}
                                  size={0.7}
                                  strapLength={0.2}
                                  strapWidth={0.7}
                                  metal="silver"
                                  finish="glossy"
                                  breeze={0.35}
                                />
                              </Suspense>
                            </div>
                          )}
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
          Drag, swing or click a card to flip it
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
            href={navHref('#cta')}
            className="group inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-cobalt hover:shadow-[0_12px_30px_-8px_rgba(37,99,235,0.6)]"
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
