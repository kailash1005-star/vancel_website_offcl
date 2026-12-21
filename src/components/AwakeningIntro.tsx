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
import PatternWaves from './PatternWaves';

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

const LEADERBOARD_ROWS = [
  { rank: '1', model: 'claude-opus-4-6', votes: '6,594', score: '1174.67', delta: '-5.16 +6.10', pct: 96, barColor: 'bg-[#A64B31]' },
  { rank: '1', model: 'claude-opus-4-6 (Thinking)', votes: '6,021', score: '1171.65', delta: '-6.76 +6.57', pct: 91, barColor: 'bg-[#A64B31]' },
  { rank: '3', model: 'claude-sonnet-4-6', votes: '7,089', score: '1129.44', delta: '-6.55 +7.19', pct: 80, barColor: 'bg-[#A64B31]' },
  { rank: '3', model: 'claude-sonnet-4-6 (Thinking)', votes: '5,687', score: '1128.72', delta: '-7.09 +9.28', pct: 76, barColor: 'bg-[#A64B31]' },
  { rank: '3', model: 'gpt-5.2-chat-latest', votes: '9,182', score: '1127.70', delta: '-5.12 +4.15', pct: 71, barColor: 'bg-[#208378]' },
  { rank: '3', model: 'claude-opus-4-5-20251101 (Thinking)', votes: '4,103', score: '1126.73', delta: '-6.91 +8.44', pct: 64, barColor: 'bg-[#A64B31]' },
  { rank: '3', model: 'claude-opus-4-5-20251101', votes: '3,607', score: '1118.70', delta: '-7.37 +6.51', pct: 54, barColor: 'bg-[#A64B31]' },
  { rank: '3', model: 'gemini-3-flash', votes: '2,921', score: '1117.50', delta: '-7.40 +8.11', pct: 46, barColor: 'bg-[#2A5E9E]' },
] as const;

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
  const [isTitleFocus, setIsTitleFocus] = useState(true);
  const [inMarqueeScene, setInMarqueeScene] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const darkBackdropRef = useRef<HTMLDivElement>(null);
  const staticLandingRef = useRef<HTMLDivElement>(null);
  const matchCutHeadlineRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const weightCanvasRef = useRef<HTMLCanvasElement>(null);
  const codeLayerNearRef = useRef<HTMLDivElement>(null);
  const codeLayerFarRef = useRef<HTMLDivElement>(null);
  const halftoneSweepRef = useRef<HTMLDivElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);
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
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const studioEnv = createStudioEnvironment(renderer, scene);
    const humanoid = createChromiumHumanoid(scene);
    const cameraRig = createCinematicCamera(width / height);
    const particles = createParticleSimulation(scene, isMobile, pixelRatio);
    const neuralAndMarquee = createNeuralAndMarqueeScene(scene);

    const rigState: CameraRigState & {
      disintegrate: number;
      transition: number;
      spotlight: number;
    } = {
      flight: 0,
      roll: 0,
      fov: 56,
      marqueeSprint: 0,
      portalRun: 0,
      disintegrate: 0,
      transition: 0,
      spotlight: 0.2,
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
          pinSpacing: false,
          scrub: 1.25,
          anticipatePin: 1,
          onEnter: () => emitNavHidden(true),
          onLeave: () => emitNavHidden(false),
          onEnterBack: () => emitNavHidden(true),
          onLeaveBack: () => emitNavHidden(false),
          onUpdate: (self) => {
            const p = self.progress;
            const beat = p < 0.24 ? 0 : p < 0.46 ? 1 : p < 0.68 ? 2 : 3;
            setActiveBeat(beat);
            setInMarqueeScene(p >= 0.78 && p < 0.95);

            // Alternating Title-Card -> Action spotlight rhythm per beat
            const ranges = [
              [0.08, 0.24],
              [0.24, 0.46],
              [0.46, 0.68],
              [0.68, 0.78],
            ];
            const [s, e] = ranges[beat];
            const local = Math.max(0, Math.min(1, (p - s) / Math.max(0.01, e - s)));
            const titleFocused = p < 0.78 && local < 0.42;
            setIsTitleFocus(titleFocused);

            if (p > 0.95) emitNavHidden(false);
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
        .to(rigState, { marqueeSprint: 1.0, roll: 0, fov: 45, duration: 0.12, ease: 'none' }, 0.78)
        .to(
          rigState,
          { portalRun: 1.0, fov: 64, transition: 1.0, duration: 0.10, ease: 'power1.inOut' },
          0.90
        );

      // Smooth spotlight dips during each beat's Title-Card phase, rising for Action phase
      [
        [0.08, 0.24],
        [0.24, 0.46],
        [0.46, 0.68],
        [0.68, 0.78],
      ].forEach(([s, e]) => {
        const mid = s + (e - s) * 0.42;
        tl.to(rigState, { spotlight: 0.15, duration: (mid - s) * 0.45, ease: 'power1.inOut' }, s)
          .to(rigState, { spotlight: 1.0, duration: (e - mid) * 0.55, ease: 'power1.inOut' }, mid);
      });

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

      // Wipe dark intro backdrop off to the left in sync with robot's right turn, revealing HeroSection live underneath
      if (darkBackdropRef.current) {
        tl.fromTo(
          darkBackdropRef.current,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.09, ease: 'none' },
          0.90
        );
      }

      if (sectionRef.current) {
        tl.to(
          sectionRef.current,
          { opacity: 0, pointerEvents: 'none', duration: 0.02, ease: 'none' },
          0.98
        );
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

      const { u, ms, pr, subjPos, subjAhead } = cameraRig.update(
        rigState,
        pointer.smoothX,
        pointer.smoothY
      );
      const wake = Math.min(1, u / 0.14);
      const inSprintFinale = ms > 0.001 || pr > 0.001;

      if (pr > 0.001) {
        const runnerX = 3.4 + pr * 5.6;
        const runnerY = -0.35;
        const runnerZ = -31.8;
        humanoid.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        humanoid.root.lookAt(runnerX + 2.0, runnerY - 1.25, runnerZ);
      } else if (inSprintFinale) {
        const runnerX = -3.4 + ms * 6.8;
        const runnerY = -0.35;
        const runnerZ = -31.8;
        humanoid.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        humanoid.root.lookAt(runnerX + 1.5, runnerY - 1.25, runnerZ);
      } else {
        humanoid.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
        humanoid.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
      }

      humanoid.updatePose(t, u, ms, pr);
      studioEnv.updateLighting(
        wake,
        rigState.transition,
        humanoid.root.position,
        inSprintFinale ? 1 : rigState.spotlight
      );
      particles.update(
        t * 0.001,
        humanoid.root.position,
        rigState.disintegrate,
        rigState.transition,
        wake
      );
      neuralAndMarquee.updateNeuralField(t, u, inSprintFinale, subjPos);
      neuralAndMarquee.updateMarquee(ms, inSprintFinale, pr, cameraRig.camera.position);

      // Flat full-screen Beat 2 LLM Weight Matrix drawn behind the 3D robot canvas
      const wCanvas = weightCanvasRef.current;
      if (wCanvas && u >= 0.44 && u < 0.68 && !inSprintFinale) {
        const wCtx = wCanvas.getContext('2d');
        if (wCtx) {
          if (wCanvas.width !== 1280) {
            wCanvas.width = 1280;
            wCanvas.height = 720;
          }
          wCtx.fillStyle = '#000000';
          wCtx.fillRect(0, 0, 1280, 720);
          const tick = t * 0.008 + u * 48;
          const layerNum = Math.max(1, 64 - (Math.floor(tick * 2.4) % 64));
          wCtx.font = '600 14px monospace';
          wCtx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          wCtx.fillText(
            `LLM_WEIGHTS // FP16_TENSOR_MATRIX   LAYER_${String(layerNum).padStart(2, '0')} -> 01   PARAMS: 70.6B   ON_PREM`,
            48,
            46
          );
          wCtx.font = '14px monospace';
          for (let r = 0; r < 18; r++) {
            for (let c = 0; c < 9; c++) {
              const seed = (r * 13 + c * 7 + 1) * 0.173;
              const raw = 9.9999 - ((tick * (0.45 + (c % 3) * 0.22) + seed * 10) % 19.9998);
              const formatted = (raw >= 0 ? ' ' : '') + raw.toFixed(4);
              const brightness = 0.22 + ((r + c + Math.floor(tick * 4)) % 5) * 0.12;
              wCtx.fillStyle = `rgba(255, 255, 255, ${brightness.toFixed(2)})`;
              wCtx.fillText(formatted, 48 + c * 134, 88 + r * 35);
            }
          }
        }
      }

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
      className="pointer-events-none absolute top-0 inset-x-0 z-40 h-[100svh] w-full bg-transparent text-white overflow-hidden select-none"
    >
      <div
        ref={frameRef}
        className="relative h-full w-full bg-transparent overflow-hidden will-change-transform"
      >
        {/* Dark studio backdrop (wipes off to the left on robot's right turn to reveal HeroSection) */}
        <div
          ref={darkBackdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[#05070B]"
        />
        {/* Fine studio film grain */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          }}
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.035] mix-blend-overlay"
        />

        {/* Multi-Depth Parallax Code & Telemetry Matrices (Beat 1 only so Beat 2 & 3 flat BGs stay clean) */}
        <div
          ref={codeLayerFarRef}
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 left-[46%] -top-12 z-[4] mix-blend-screen hidden md:grid grid-cols-2 gap-6 p-8 font-mono text-[9px] leading-5 text-slate-400/20 transition-opacity duration-500 ${
            activeBeat === 1 && !inMarqueeScene ? 'opacity-100' : 'opacity-0'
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
          className={`pointer-events-none absolute right-0 left-[50%] -top-16 z-[4] mix-blend-screen hidden md:grid grid-cols-2 gap-4 p-6 font-mono text-[10px] leading-5 text-slate-300/25 transition-opacity duration-500 ${
            activeBeat === 1 && !inMarqueeScene ? 'opacity-100' : 'opacity-0'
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

        {/* Beat 2 Flat Full-Screen Background: Pure Black + White LLM Tensor Weight Matrix (behind 3D robot) */}
        <canvas
          ref={weightCanvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[5] h-full w-full object-cover transition-opacity duration-500 ${
            activeBeat === 2 && !inMarqueeScene ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Beat 3 Flat Full-Screen Background: Growing Model Leaderboard (behind 3D robot) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[6] bg-[#070A12] flex items-center justify-center px-6 md:px-14 transition-opacity duration-500 ${
            activeBeat === 3 && !inMarqueeScene ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-full h-full max-w-[1400px] flex flex-col justify-center font-mono text-[11px] text-slate-300 opacity-65">
            <div className="grid grid-cols-12 gap-3 border-b border-white/10 pb-2.5 text-[10px] tracking-[0.18em] text-slate-500">
              <span className="col-span-1">#</span>
              <span className="col-span-4">MODEL</span>
              <span className="col-span-2 text-right">VOTES</span>
              <span className="col-span-5">SCORE</span>
            </div>
            <div className="divide-y divide-white/10">
              {LEADERBOARD_ROWS.map((row, idx) => (
                <div key={row.model} className="grid grid-cols-12 gap-3 items-center py-3">
                  <span className="col-span-1 inline-flex h-5 w-5 items-center justify-center bg-white/10 text-[10px] text-slate-200">
                    {row.rank}
                  </span>
                  <span className="col-span-4 truncate text-slate-200">{row.model}</span>
                  <span className="col-span-2 text-right text-slate-400">{row.votes}</span>
                  <div className="col-span-5 space-y-1.5">
                    <div className="flex items-baseline gap-2 text-[10px]">
                      <span className="font-semibold text-white">{row.score}</span>
                      <span className="text-slate-500">{row.delta}</span>
                    </div>
                    <div className="h-3 w-full bg-white/[0.04] overflow-hidden">
                      <div
                        style={{
                          width: `${row.pct}%`,
                          transitionDelay: `${idx * 75}ms`,
                        }}
                        className={`h-full ${row.barColor} origin-left transition-transform duration-1000 ease-out ${
                          activeBeat === 3 && !inMarqueeScene ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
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

        {/* Landing Page with PatternWaves Silk Background: Centered Typography + Match-Cut on Scroll */}
        <div
          ref={staticLandingRef}
          className="pointer-events-auto absolute inset-0 z-[25] bg-[#000000] text-white flex items-center justify-center px-6 md:px-14 will-change-transform"
        >
          <div className="absolute inset-0 z-0">
            <PatternWaves
              preset="silk"
              color="#ffffff"
              backgroundColor="#000000"
              fade="edges"
              interactive
              cursorSize={50}
              cursorStrength={0.3}
              markSize={0.8}
              depth={0.45}
              shine={0.55}
              contrast={0.85}
              speed={1.45}
              fadeSize={0.85}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_48%,rgba(0,0,0,0.68)_0%,rgba(0,0,0,0.28)_48%,transparent_76%)]"
          />

          <div
            ref={matchCutHeadlineRef}
            className="pointer-events-none relative z-10 max-w-[820px] mx-auto text-center will-change-transform"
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

        {/* Moody scrim during Title-Card phase so centered text owns the screen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[18] transition-all duration-700 ${
            inMarqueeScene
              ? 'opacity-0'
              : isTitleFocus
                ? 'opacity-100 bg-[#05070B]/70'
                : 'opacity-80 bg-[radial-gradient(ellipse_at_20%_25%,rgba(5,7,11,0.75)_0%,transparent_60%)]'
          }`}
        />

        {/* Layer 3: Alternating Title-Card (centered) -> Action (compact corner label) */}
        <div
          className={`pointer-events-none relative z-20 h-full max-w-site mx-auto px-6 md:px-14 flex transition-all duration-700 ease-expo ${
            inMarqueeScene
              ? 'opacity-0'
              : isTitleFocus
                ? 'items-center justify-center text-center opacity-100'
                : 'items-start justify-start pt-10 md:pt-12 text-left opacity-90'
          }`}
        >
          <div
            className={`relative transition-all duration-700 ease-expo ${
              isTitleFocus ? 'w-full max-w-[780px] min-h-[260px]' : 'w-full max-w-[420px] min-h-[110px]'
            }`}
          >
            {WALKTHROUGH_BEATS.map((beat, idx) => {
              const isActive = idx === activeBeat;
              const isPast = idx < activeBeat;
              return (
                <div
                  key={beat.id}
                  className={`absolute inset-0 flex flex-col ${
                    isTitleFocus ? 'justify-center items-center' : 'justify-start items-start'
                  } ${isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}
                >
                  <div className="overflow-hidden">
                    <span
                      className={`inline-block font-mono text-xs tracking-[0.28em] uppercase text-cobalt-soft transition-all duration-500 ease-expo ${
                        isActive
                          ? 'opacity-100 translate-y-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full'
                            : 'opacity-0 translate-y-full'
                      }`}
                    >
                      {beat.eyebrow}
                    </span>
                  </div>

                  <div className={`${isTitleFocus ? 'mt-4' : 'mt-2'} overflow-hidden transition-all duration-500`}>
                    <h2
                      style={{ transitionDelay: isActive ? '70ms' : '0ms' }}
                      className={`font-display font-semibold tracking-[-0.04em] leading-[1.04] text-white transition-all duration-700 ease-expo ${
                        isTitleFocus
                          ? 'text-[clamp(2.5rem,5.4vw,4.75rem)]'
                          : 'text-[clamp(1.25rem,2.1vw,1.75rem)] text-slate-200'
                      } ${
                        isActive
                          ? 'opacity-100 translate-y-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full'
                            : 'opacity-0 translate-y-full'
                      }`}
                    >
                      {beat.headline}
                    </h2>
                  </div>

                  <div
                    className={`overflow-hidden transition-all duration-500 ${
                      isTitleFocus ? 'mt-5 max-h-40 opacity-100' : 'mt-0 max-h-0 opacity-0'
                    }`}
                  >
                    <p
                      style={{ transitionDelay: isActive ? '140ms' : '0ms' }}
                      className={`text-base md:text-xl leading-[1.6] text-slate-300 max-w-[44ch] transition-all duration-500 ease-expo ${
                        isActive
                          ? 'opacity-100 translate-y-0'
                          : isPast
                            ? 'opacity-0 -translate-y-full'
                            : 'opacity-0 translate-y-full'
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

      </div>
    </section>
  );
}
