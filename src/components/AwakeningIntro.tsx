import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createStudioEnvironment } from './intro/StudioEnvironment';
import { createChromiumHumanoid } from './intro/ChromiumHumanoid';
import { createCinematicCamera, type CameraRigState } from './intro/CinematicCamera';
import { createParticleSimulation } from './intro/ParticleSimulation';
import { createNeuralAndMarqueeScene } from './intro/NeuralNetworkScene';

gsap.registerPlugin(ScrollTrigger);

const CODE_LINES = [
  'BOUNDARY::SEAL(LOCAL_CLUSTER) -> OK',
  'PIPELINE::DEDUP(WAREHOUSE_V4) -> VERIFIED',
  'EXPLAIN::CAUSAL_GRAPH(NODE_01) -> ARMED',
  'EGRESS_GUARD::DROP(EXTERNAL) -> ENFORCED',
  'MODEL_WEIGHTS::MOUNT(/ON_PREM) -> READY',
  'AUDIT_TRAIL::SIGN(DETERMINISTIC) -> OK',
  'TOKEN_METER::BYPASS(ZERO_COST) -> ACTIVE',
  'RISK_POLICY::CHECK(DAY_ONE) -> PASSED',
];

const WALKTHROUGH_BEATS = [
  {
    id: 'entry',
    eyebrow: 'VANCEL',
    headline: 'Own your intelligence.',
    sub: 'Private intelligence. Controlled infrastructure.',
  },
  {
    id: 'data',
    eyebrow: '01 // DATA ENGINEERING',
    headline: 'Your data stays yours.',
    sub: 'Cleaned, labelled, deduplicated and warehouse-ready inside your perimeter.',
  },
  {
    id: 'private-ai',
    eyebrow: '02 // PRIVATE AI',
    headline: 'Intelligence that runs on your ground.',
    sub: 'Models, orchestration and pipelines inside your own infrastructure.',
  },
  {
    id: 'safety',
    eyebrow: '03 // AI SAFETY',
    headline: 'Fast because it is safe.',
    sub: 'Your data. Your models. Your intelligence.',
  },
] as const;

export function AwakeningIntro() {
  const reducedMotion = useReducedMotion();
  const [activeBeat, setActiveBeat] = useState(0);
  const [inMarqueeScene, setInMarqueeScene] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const staticLandingRef = useRef<HTMLDivElement>(null);
  const matchCutHeadlineRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const codeLayerNearRef = useRef<HTMLDivElement>(null);
  const codeLayerFarRef = useRef<HTMLDivElement>(null);
  const halftoneSweepRef = useRef<HTMLDivElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);
  const lightBridgeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !canvasHostRef.current) return;

    const host = canvasHostRef.current;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    const isMobile = width < 768;
    const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.setClearColor(0x05070b, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const studioEnv = createStudioEnvironment(renderer, scene);
    const humanoid = createChromiumHumanoid(scene);
    const cameraRig = createCinematicCamera(width / height);
    const particles = createParticleSimulation(scene, isMobile, pixelRatio);
    const neuralAndMarquee = createNeuralAndMarqueeScene(scene);

    const rigState: CameraRigState & { disintegrate: number; transition: number } = {
      flight: 0,
      roll: 0,
      fov: 56,
      marqueeSprint: 0,
      disintegrate: 0,
      transition: 0,
    };

    const pointer = { nx: 0, ny: 0, smoothX: 0, smoothY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.nx = e.clientX / window.innerWidth - 0.5;
      pointer.ny = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const emitNavHidden = (hidden: boolean) => {
      window.dispatchEvent(new CustomEvent('vancel:deck-nav', { detail: { hidden } }));
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=520%',
          pin: true,
          pinSpacing: true,
          scrub: 1.25,
          anticipatePin: 1,
          onEnter: () => emitNavHidden(true),
          onLeave: () => emitNavHidden(false),
          onEnterBack: () => emitNavHidden(true),
          onLeaveBack: () => emitNavHidden(false),
          onUpdate: (self) => {
            const p = self.progress;
            setActiveBeat(p < 0.22 ? 0 : p < 0.46 ? 1 : p < 0.68 ? 2 : 3);
            setInMarqueeScene(p >= 0.78 && p < 0.93);
            if (p > 0.93) emitNavHidden(false);
            else if (self.isActive) emitNavHidden(true);
          },
        },
      });

      // Match-cut transition: centered landing headline scales toward camera into the centered chrome humanoid
      if (matchCutHeadlineRef.current) {
        tl.to(
          matchCutHeadlineRef.current,
          { scale: 1.2, letterSpacing: '0.02em', opacity: 0, duration: 0.11, ease: 'power1.inOut' },
          0
        );
      }
      if (staticLandingRef.current) {
        tl.to(
          staticLandingRef.current,
          { opacity: 0, pointerEvents: 'none', duration: 0.11, ease: 'power1.inOut' },
          0.02
        );
      }

      if (progressBarRef.current) {
        tl.fromTo(progressBarRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
      }

      // Smooth Slow-Motion Cinema Camera & Disintegration Choreography
      tl.to(rigState, { flight: 0.16, fov: 46, roll: -0.04, duration: 0.14, ease: 'power1.inOut' }, 0)
        .to(rigState, { flight: 0.34, roll: 0.08, fov: 48, duration: 0.22, ease: 'power1.inOut' }, 0.14)
        .to(rigState, { flight: 0.60, roll: -0.08, fov: 47, duration: 0.22, ease: 'power1.inOut' }, 0.36)
        .to(rigState, { flight: 0.84, roll: 0.03, fov: 46, duration: 0.20, ease: 'power1.inOut' }, 0.58)
        .to(rigState, { marqueeSprint: 1.0, roll: 0, fov: 45, duration: 0.14, ease: 'none' }, 0.78)
        .to(
          rigState,
          { flight: 1.0, fov: 62, disintegrate: 1.0, transition: 1.0, duration: 0.11, ease: 'power1.inOut' },
          0.89
        );

      if (codeLayerNearRef.current) {
        tl.fromTo(codeLayerNearRef.current, { y: 0 }, { y: -120, duration: 1, ease: 'none' }, 0);
      }
      if (codeLayerFarRef.current) {
        tl.fromTo(codeLayerFarRef.current, { y: 0 }, { y: -44, duration: 1, ease: 'none' }, 0);
      }

      if (halftoneSweepRef.current) {
        [0.20, 0.44, 0.66].forEach((at) => {
          tl.fromTo(
            halftoneSweepRef.current,
            { opacity: 0, scale: 0.98 },
            { opacity: 0.35, scale: 1.01, duration: 0.04, ease: 'power1.in' },
            at - 0.02
          ).to(
            halftoneSweepRef.current,
            { opacity: 0, scale: 1.05, duration: 0.05, ease: 'power1.out' },
            at + 0.02
          );
        });
      }

      if (curvePathRef.current) {
        const len = curvePathRef.current.getTotalLength();
        gsap.set(curvePathRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(curvePathRef.current, { strokeDashoffset: 0, duration: 0.18, ease: 'power1.inOut' }, 0.60);
      }

      if (frameRef.current) {
        tl.to(
          frameRef.current,
          { borderBottomLeftRadius: '36px', borderBottomRightRadius: '36px', scale: 0.96, yPercent: -6, duration: 0.08, ease: 'power1.inOut' },
          0.92
        );
      }

      if (lightBridgeRef.current) {
        tl.to(lightBridgeRef.current, { opacity: 1, duration: 0.08, ease: 'power1.inOut' }, 0.92);
      }
    }, sectionRef);

    let inView = true;
    let raf = 0;

    const renderLoop = (t: number) => {
      if (!inView || !renderer) {
        raf = 0;
        return;
      }

      pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.06;
      pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.06;

      const { u, ms, subjPos, subjAhead } = cameraRig.update(
        rigState,
        pointer.smoothX,
        pointer.smoothY
      );
      const wake = Math.min(1, u / 0.14);
      const inSprintFinale = ms > 0.001;

      if (inSprintFinale) {
        const runnerX = -3.4 + ms * 6.8;
        const runnerY = -0.35;
        const runnerZ = -31.8;
        humanoid.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        humanoid.root.lookAt(runnerX + 1.5, runnerY - 1.25, runnerZ);
      } else {
        humanoid.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
        humanoid.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
      }

      humanoid.updatePose(t, u, ms, rigState.disintegrate);
      studioEnv.updateLighting(wake, rigState.transition, humanoid.root.position);
      particles.update(
        t * 0.001,
        humanoid.root.position,
        rigState.disintegrate,
        rigState.transition,
        wake
      );
      neuralAndMarquee.updateWeightMatrix(
        t,
        u,
        inSprintFinale,
        subjPos,
        cameraRig.camera.position
      );
      neuralAndMarquee.updateLeaderboard(
        u,
        inSprintFinale,
        subjPos,
        cameraRig.camera.position
      );
      neuralAndMarquee.updateMarquee(ms, inSprintFinale, cameraRig.camera.position);

      renderer.render(scene, cameraRig.camera);
      raf = window.requestAnimationFrame(renderLoop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView && !raf) raf = window.requestAnimationFrame(renderLoop);
      },
      { threshold: 0.01 }
    );
    observer.observe(sectionRef.current);
    raf = window.requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!renderer || !host) return;
      const nw = host.clientWidth || window.innerWidth;
      const nh = host.clientHeight || window.innerHeight;
      cameraRig.camera.aspect = nw / nh;
      cameraRig.camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      emitNavHidden(false);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(raf);
      ctx.revert();
      studioEnv.dispose();
      humanoid.dispose();
      particles.dispose();
      neuralAndMarquee.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Vancel 3D space walkthrough"
      className="relative h-[100svh] w-full bg-[#F4F7FB] text-white overflow-hidden select-none"
    >
      <div
        ref={frameRef}
        className="relative h-full w-full bg-[#05070B] overflow-hidden will-change-transform"
      >
        {/* Fine studio film grain */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          }}
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.035] mix-blend-overlay"
        />

        {/* Multi-Depth Parallax Code & Telemetry Matrices */}
        <div
          ref={codeLayerFarRef}
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 left-[46%] -top-12 z-[11] mix-blend-screen hidden md:grid grid-cols-2 gap-6 p-8 font-mono text-[9px] leading-5 text-slate-400/20 transition-opacity duration-500 ${
            activeBeat === 0 ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {Array.from({ length: 2 }).map((_, colIdx) => (
            <div key={colIdx} className="space-y-2 overflow-hidden">
              {CODE_LINES.map((line, lineIdx) => (
                <div key={`far-${colIdx}-${lineIdx}`} className="truncate">
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div
          ref={codeLayerNearRef}
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 left-[50%] -top-16 z-[12] mix-blend-screen hidden md:grid grid-cols-2 gap-4 p-6 font-mono text-[10px] leading-5 text-slate-300/25 transition-opacity duration-500 ${
            activeBeat === 1 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {Array.from({ length: 2 }).map((_, colIdx) => (
            <div key={colIdx} className="space-y-1.5 overflow-hidden">
              {CODE_LINES.map((line, lineIdx) => (
                <div key={`near-${colIdx}-${lineIdx}`} className="truncate">
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Halftone dot-matrix pixel-block dissolve overlay */}
        <div
          ref={halftoneSweepRef}
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148,163,184,0.35) 1.5px, transparent 1.5px), radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            backgroundPosition: '0 0, 9px 9px',
          }}
          className="pointer-events-none opacity-0 absolute inset-0 z-[18]"
        />

        {/* Layer 2: Three.js 3D Studio + Humanoid + Particle Canvas */}
        <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-10" />

        {/* Static Dark Studio Landing Page: Centered Typography + Match-Cut on Scroll */}
        <div
          ref={staticLandingRef}
          className="absolute inset-0 z-[25] bg-[#05070B] text-white flex items-center justify-center px-6 md:px-14 will-change-transform"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(148,163,184,0.10)_0%,rgba(15,23,42,0.05)_44%,transparent_72%)]"
          />

          <div
            ref={matchCutHeadlineRef}
            className="relative max-w-[820px] mx-auto text-center will-change-transform"
          >
            <p className="font-mono text-[11px] tracking-[0.34em] uppercase text-slate-400">
              VANCEL
            </p>
            <h1 className="mt-5 font-display font-semibold tracking-[-0.04em] text-[clamp(2.6rem,5.6vw,5.1rem)] leading-[1.02] text-white">
              {HERO_COPY.h1}
            </h1>
            <p className="mt-6 mx-auto text-base md:text-xl leading-[1.6] text-slate-300 max-w-[46ch]">
              {HERO_COPY.subhead}
            </p>
          </div>
        </div>

        {/* Top minimal timeline hairline */}
        <div className="pointer-events-none absolute top-0 inset-x-0 z-30 h-[2px] bg-white/10">
          <div ref={progressBarRef} className="h-full w-full bg-cobalt origin-left" />
        </div>

        {/* Soft dark readability scrim behind left headline column */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[18] bg-[radial-gradient(ellipse_at_22%_50%,rgba(5,7,11,0.88)_0%,rgba(5,7,11,0.52)_45%,transparent_75%)] transition-opacity duration-500 ${
            inMarqueeScene ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Layer 3: Sharp Layout-Locked Kinetic Typography with Masked Line Reveals */}
        <div
          className={`pointer-events-none relative z-20 h-full max-w-site mx-auto px-6 md:px-14 flex items-center transition-opacity duration-400 ${
            inMarqueeScene ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="relative w-full max-w-[580px] min-h-[260px]">
            {WALKTHROUGH_BEATS.map((beat, idx) => {
              const isActive = idx === activeBeat;
              const isPast = idx < activeBeat;
              return (
                <div
                  key={beat.id}
                  className={`absolute inset-0 flex flex-col justify-center ${
                    isActive ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <span
                      className={`inline-block font-mono text-xs tracking-[0.28em] uppercase text-cobalt-soft transition-all duration-500 ease-expo ${
                        isActive
                          ? 'opacity-100 translate-y-0 translate-x-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full -translate-x-4'
                            : 'opacity-0 translate-y-full translate-x-4'
                      }`}
                    >
                      {beat.eyebrow}
                    </span>
                  </div>

                  <div className="mt-4 overflow-hidden">
                    <h2
                      style={{ transitionDelay: isActive ? '70ms' : '0ms' }}
                      className={`font-display font-semibold tracking-[-0.04em] text-[clamp(2.4rem,5vw,4.35rem)] leading-[1.02] text-white transition-all duration-500 ease-expo ${
                        isActive
                          ? 'opacity-100 translate-y-0 translate-x-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full -translate-x-6'
                            : 'opacity-0 translate-y-full translate-x-8'
                      }`}
                    >
                      {beat.headline}
                    </h2>
                  </div>

                  <div className="mt-5 overflow-hidden">
                    <p
                      style={{ transitionDelay: isActive ? '140ms' : '0ms' }}
                      className={`text-base md:text-lg leading-[1.6] text-slate-300 max-w-[42ch] transition-all duration-500 ease-expo ${
                        isActive
                          ? 'opacity-100 translate-y-0 translate-x-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full -translate-x-4'
                            : 'opacity-0 translate-y-full translate-x-6'
                      }`}
                    >
                      {beat.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AR-style glowing verification curve */}
        <svg
          viewBox="0 0 1200 600"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[16] w-full h-full opacity-75"
          fill="none"
        >
          <path
            ref={curvePathRef}
            d="M 140 480 C 380 460, 560 390, 740 280 C 890 190, 1020 120, 1140 85"
            stroke="url(#vancelCurveGrad)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="vancelCurveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(148,163,184,0.2)" />
              <stop offset="65%" stopColor="rgba(147,197,253,0.85)" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>
        </svg>

        {/* Right-side vertical scroll tick rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex flex-col items-end gap-3 absolute right-6 md:right-10 top-1/2 -translate-y-1/2 z-30 font-mono text-[10px]"
        >
          {WALKTHROUGH_BEATS.map((beat, idx) => {
            const isActive = idx === activeBeat;
            return (
              <div key={beat.id} className="flex items-center gap-2.5">
                <span
                  className={`transition-colors duration-300 ${
                    isActive ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  0{idx}
                </span>
                <span
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    isActive ? 'w-6 bg-cobalt-soft' : 'w-2.5 bg-white/25'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Seamless Luminance Bridge into Light-Platinum Hero (#F4F7FB) */}
        <div
          ref={lightBridgeRef}
          aria-hidden="true"
          className="pointer-events-none opacity-0 absolute inset-0 z-40 bg-[linear-gradient(180deg,#F4F7FB_0%,#E8EEF6_100%)]"
        />
      </div>
    </section>
  );
}
