import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight, User } from 'lucide-react';
import { TEAM_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import SpotlightCard from './reactbits/SpotlightCard';

gsap.registerPlugin(ScrollTrigger, SplitText);

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
}

/** Gentle 3D tilt toward the pointer; resets on leave. */
function tiltMove(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
  el.style.setProperty('--px', `${(x * 10).toFixed(1)}px`);
  el.style.setProperty('--py', `${(y * 8).toFixed(1)}px`);
}
function tiltLeave(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  ['--rx', '--ry', '--px', '--py'].forEach((v) => el.style.setProperty(v, '0'));
}

export function TeamSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();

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

      gsap.from('.team-card', {
        y: 60,
        opacity: 0,
        scale: 0.94,
        duration: 1.1,
        stagger: 0.14,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.team-grid', start: 'top 85%', once: true },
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
      className="relative overflow-hidden border-t border-slate-300/70 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(37,99,235,0.1),transparent_70%),linear-gradient(180deg,#F8FAFC_0%,#E8EEF6_100%)] py-24 text-[#0F172A] md:py-32"
    >
      {/* Faint architectural grid for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000,transparent)]"
      />

      <div className="relative mx-auto max-w-site px-6 md:px-10">
        <div className="mx-auto max-w-[760px] text-center">
          <h2
            ref={headingRef}
            className="font-display text-[clamp(2.25rem,4.4vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.035em]"
          >
            {TEAM_COPY.heading}
          </h2>
          <p className="team-fade mx-auto mt-5 max-w-[62ch] text-lg leading-[1.65] text-slate-600">
            {TEAM_COPY.intro}
          </p>
        </div>

        {/* Compact team cards */}
        <ul className="team-grid mx-auto mt-12 grid max-w-[1100px] grid-cols-1 gap-5 [perspective:1000px] sm:grid-cols-2 lg:grid-cols-3 md:mt-14">
          {TEAM_COPY.members.map((m) => (
            <li
              key={m.name}
              className="team-card [--rx:0deg] [--ry:0deg] [--px:0px] [--py:0px]"
              onPointerMove={tiltMove}
              onPointerLeave={tiltLeave}
            >
              <SpotlightCard
                theme="light"
                spotlightColor="#2563EB"
                intensity={0.9}
                spotlightSize={260}
                borderGlow={0.9}
                className="group !rounded-[22px] !p-5 transition-transform duration-300 ease-out [transform:rotateX(var(--rx))_rotateY(var(--ry))] hover:-translate-y-1"
              >
                <div className="flex items-center gap-5">
                  {/* Portrait (placeholder until a photo is supplied) */}
                  <div
                    style={{ transform: 'translate(var(--px), var(--py))' }}
                    className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#1E293B_0%,#0F172A_100%)] ring-1 ring-slate-900/10 transition-transform duration-200 ease-out"
                  >
                    {m.photo ? (
                      <img
                        src={m.photo}
                        alt={m.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-expo group-hover:scale-110"
                      />
                    ) : (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(37,99,235,0.45),transparent_65%)]"
                        />
                        <User
                          aria-hidden="true"
                          strokeWidth={1.2}
                          className="absolute left-1/2 top-[62%] h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2 text-white/15 transition-transform duration-700 ease-expo group-hover:scale-110"
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tracking-wider text-white">
                          {initials(m.name)}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-semibold leading-tight tracking-[-0.02em]">
                      {m.name}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-cobalt">{m.role}</p>
                    <span className="mt-3 block h-[2px] w-8 rounded-full bg-cobalt/40 transition-all duration-500 ease-expo group-hover:w-full group-hover:bg-cobalt" />
                  </div>

                  {m.linkedin && (
                    <a
                      href={m.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${m.name} on LinkedIn`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white"
                    >
                      <span aria-hidden="true" className="text-sm font-bold leading-none">in</span>
                    </a>
                  )}
                </div>
              </SpotlightCard>
            </li>
          ))}
        </ul>

        {/* Values strip */}
        <ul className="team-values mx-auto mt-14 grid max-w-[1100px] grid-cols-1 divide-y divide-slate-300 border-y border-slate-300 md:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0">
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
            href="#cta"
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
