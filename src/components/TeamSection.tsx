import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight } from 'lucide-react';
import { TEAM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import Lanyard from './reactbits/Lanyard';
import { buildCardArt } from './teamCardArt';
import { navHref } from '../lib/nav';

gsap.registerPlugin(ScrollTrigger, SplitText);

type CardArt = { front: string; back: string; strap: string };

export function TeamSection({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const Heading = standalone ? 'h1' : 'h2';
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [art, setArt] = useState<CardArt[] | null>(null);
  const [wide, setWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  const overlayRef = useRef<HTMLDivElement>(null);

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
      const overlay = overlayRef.current;
      if (!overlay) return;
      const target = e.target as Element | null;
      if (target instanceof HTMLCanvasElement && overlay.contains(target)) return; // captured: handled natively
      const canvases = overlay.querySelectorAll('canvas');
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

  // Mount the three WebGL lanyards only when the section is close to the viewport.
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

  useEffect(() => {
    if (!near) return;
    let alive = true;
    Promise.all(TEAM_COPY.members.map((m) => buildCardArt(m))).then((r) => {
      if (alive) setArt(r);
    });
    return () => {
      alive = false;
    };
  }, [near]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !headingRef.current) return;

    const ctx = gsap.context(() => {
      const split = SplitText.create(headingRef.current!, { type: 'words', mask: 'words' });
      gsap.from(split.words, {
        yPercent: 110,
        duration: 0.9,
        stagger: 0.07,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%', once: true },
      });

      gsap.from('.team-fade', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 62%', once: true },
      });

      gsap.from('.team-value', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.team-values', start: 'top 90%', once: true },
      });

      return () => split.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="team"
      ref={sectionRef}
      className={`relative overflow-hidden border-t border-slate-300/70 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(37,99,235,0.1),transparent_70%),linear-gradient(180deg,#F8FAFC_0%,#E8EEF6_100%)] pb-24 text-[#0F172A] md:pb-32 ${standalone ? 'min-h-screen pt-40 md:pt-48' : 'pt-24 md:pt-32'}`}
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
            className="font-display text-[clamp(2.25rem,4.4vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.035em]"
          >
            {TEAM_COPY.heading}
          </Heading>
          <p className="team-fade mx-auto mt-5 max-w-[62ch] text-lg leading-[1.65] text-slate-600">
            {TEAM_COPY.intro}
          </p>
        </div>

        {/* ID cards hanging from lanyards (drag, swing and click to flip) */}
        <div className="relative">
          {wide ? (
            <>
              {/* Layout placeholders keep the original space; the cards themselves live in the overlay */}
              <ul className="mx-auto mt-6 grid h-[520px] max-w-[1100px] grid-cols-3 gap-2">
                {TEAM_COPY.members.map((m) => (
                  <li key={m.name}>
                    <span className="sr-only">
                      {m.name}, {m.role}
                    </span>
                  </li>
                ))}
              </ul>
              {/* Full-width, transparent overlay: cards follow the cursor anywhere in the section */}
              <div
                ref={overlayRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-6 z-20 h-[900px] w-screen -translate-x-1/2 [&_canvas]:pointer-events-none"
              >
                {art &&
                  (['left', 'center', 'right'] as const).map((anchor, idx) => (
                    <div key={anchor} className="absolute inset-0">
                      <Lanyard
                        frontImage={art[idx].front}
                        backImage={art[idx].back}
                        strapImage={art[idx].strap}
                        anchor={anchor}
                        cornerRadius={0.15}
                        gravity={0.6}
                        size={0.4}
                        strapLength={0}
                        strapWidth={0.7}
                        metal="silver"
                        finish="glossy"
                        breeze={0.2}
                      />
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <ul className="mx-auto mt-6 grid max-w-[1100px] grid-cols-1 gap-2 sm:grid-cols-2">
              {TEAM_COPY.members.map((m, idx) => (
                <li key={m.name} className="relative h-[460px] sm:h-[520px]">
                  <span className="sr-only">
                    {m.name}, {m.role}
                  </span>
                  {art && (
                    <Lanyard
                      frontImage={art[idx].front}
                      backImage={art[idx].back}
                      strapImage={art[idx].strap}
                      cornerRadius={0.15}
                      gravity={0.6}
                      size={0.7}
                      strapLength={0.2}
                      strapWidth={0.7}
                      metal="silver"
                      finish="glossy"
                      breeze={0.35}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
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
