import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createStudioEnvironment } from './intro/StudioEnvironment';
import { createChromiumHumanoid, preloadRobotModel } from './intro/ChromiumHumanoid';
import { createCinematicCamera, type CameraRigState } from './intro/CinematicCamera';
import { createParticleSimulation } from './intro/ParticleSimulation';
import { createNeuralAndMarqueeScene } from './intro/NeuralNetworkScene';
import { INTRO_ENV_EVENT, VancelLogoIntro } from './VancelLogoIntro';
import { CHAPTER_STOPS, INTRO_SCREENS, warpProgress } from './intro/timing';
import { takeHomeLanding } from '../lib/router';
import { jumpToSection } from '../lib/nav';
import { whenIntroClockDone, whenIntroClockStarted } from './intro/clock';
import { RUN_DISTANCE, RUN_START_X } from './intro/timing';
import { renderPixelRatio } from '../lib/renderQuality';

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
  // True once the walkthrough is handing over to the hero (captions and overlays step aside).
  const [exiting, setExiting] = useState(false);
  // Hidden on the black opening; shown when the brand scene appears around the mark.
  const [introShown, setIntroShown] = useState(false);
  useEffect(() => {
    // Shown together with the brand scene, once the spinning mark nears the centre.
    const show = () => setIntroShown(true);
    window.addEventListener(INTRO_ENV_EVENT, show);
    const stop = whenIntroClockDone(show); // safety net
    return () => {
      window.removeEventListener(INTRO_ENV_EVENT, show);
      stop();
    };
  }, []);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const darkBackdropRef = useRef<HTMLDivElement>(null);
  const staticLandingRef = useRef<HTMLDivElement>(null);
  const wipeBandRef = useRef<HTMLDivElement>(null);
  const matchCutHeadlineRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const weightCanvasRef = useRef<HTMLCanvasElement>(null);
  const codeLayerNearRef = useRef<HTMLDivElement>(null);
  const codeLayerFarRef = useRef<HTMLDivElement>(null);
  const halftoneSweepRef = useRef<HTMLDivElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const uiLayerRef = useRef<HTMLDivElement>(null);
  const curveSvgRef = useRef<SVGSVGElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const railFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const skipRef = useRef<HTMLButtonElement>(null);
  // Set inside the effect; used by the chapter rail and the skip button.
  const jumpToChapterRef = useRef<(idx: number) => void>(() => {});
  const skipIntroRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !canvasHostRef.current) return;

    const host = canvasHostRef.current;
    const width = window.innerWidth || host.clientWidth;
    const height = window.innerHeight || host.clientHeight;
    const isMobile = width < 768;
    const pixelRatio = renderPixelRatio();

    // The heavy 3D world (WebGL renderer, studio, robot, particles) is built only after the logo
    // spin has finished and the browser has a quiet moment, so nothing competes with the logo.
    // The scroll timeline below runs without it; if someone scrolls early, it is built at once.
    const cameraRig = createCinematicCamera(width / height);
    let renderer: THREE.WebGLRenderer | null = null;
    type World = {
      scene: THREE.Scene;
      studioEnv: ReturnType<typeof createStudioEnvironment>;
      humanoid: ReturnType<typeof createChromiumHumanoid>;
      particles: ReturnType<typeof createParticleSimulation>;
      neuralAndMarquee: ReturnType<typeof createNeuralAndMarqueeScene>;
    };
    let world: World | null = null;
    let disposed = false;
    // Where the walkthrough ends (set once the scroll trigger exists).
    let introEndY = Infinity;
    // Background builds are skipped when the visitor is already past the walkthrough.
    const buildIfInIntro = () => {
      if (window.scrollY < introEndY - 2) build3D();
    };
    const build3D = () => {
      if (world || disposed) return;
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
      renderer.setSize(window.innerWidth || width, window.innerHeight || height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.95;
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      world = {
        scene,
        studioEnv: createStudioEnvironment(renderer, scene),
        humanoid: createChromiumHumanoid(scene),
        particles: createParticleSimulation(scene, isMobile, pixelRatio),
        neuralAndMarquee: createNeuralAndMarqueeScene(scene),
      };
      if (inView && !raf) raf = window.requestAnimationFrame(renderLoop);
    };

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
    emitNavHidden(true);

    // How fast the visitor is scrolling (0 = still, 1 = brisk). Drives stride pace and lean.
    let motionTarget = 0;
    let motion = 0;

    // Jumps straight to the end of the intro (the home / hero section) without replaying it.
    let goHome: (() => void) | null = null;

    const ctx = gsap.context(() => {
      // The walkthrough timeline is driven by a warped scroll position (with a hold at every
      // chapter) and eased toward it, so the motion follows the wheel evenly instead of in bursts.
      const tl = gsap.timeline({ paused: true });
      const BEAT_RANGES = [0.24, 0.46, 0.68];
      tl.eventCallback('onUpdate', () => {
        const p = tl.progress();
        const beat = p < BEAT_RANGES[0] ? 0 : p < BEAT_RANGES[1] ? 1 : p < BEAT_RANGES[2] ? 2 : 3;
        setActiveBeat(beat);
        setExiting(p >= 0.78);
        // Chapter rail: how far through each chapter we are
        const bounds = [0.12, ...BEAT_RANGES, 0.78];
        railFillRefs.current.forEach((el, i) => {
          if (!el) return;
          const f = Math.min(1, Math.max(0, (p - bounds[i]) / (bounds[i + 1] - bounds[i])));
          el.style.transform = `scaleX(${f})`;
        });
      });

      let progressTween: gsap.core.Tween | null = null;
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${INTRO_SCREENS * 100}%`,
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        onEnter: () => emitNavHidden(true),
        onLeave: () => {
          emitNavHidden(false);
          window.dispatchEvent(new Event('vancel:intro-done'));
        },
        onEnterBack: () => emitNavHidden(true),
        onLeaveBack: () => emitNavHidden(false),
        onUpdate: (self) => {
          // Build the 3D world only while the visitor is actually inside the walkthrough.
          if (self.progress > 0.003 && self.progress < 0.98) build3D();
          const target = warpProgress(self.progress);
          if (Math.abs(target - tl.progress()) > 0.4) {
            // A big jump (refresh that restores the scroll position, a link): land directly
            // instead of animating through the whole walkthrough.
            progressTween?.kill();
            tl.progress(target);
            if (target >= 1) window.dispatchEvent(new Event('vancel:intro-done'));
          } else {
            progressTween = gsap.to(tl, {
              progress: target,
              duration: 0.9,
              ease: 'power3.out',
              overwrite: true,
            });
          }
          motionTarget = Math.min(1, Math.abs(self.getVelocity()) / 2600);

          if (self.progress > 0.96) emitNavHidden(false);
          else if (self.isActive) emitNavHidden(true);
        },
      });

      const scrollToProgress = (s: number, duration = 1.6) => {
        const top = st.start + s * (st.end - st.start);
        const detail = { top, duration, handled: false };
        window.dispatchEvent(new CustomEvent('vancel:scroll-to', { detail }));
        if (!detail.handled) window.scrollTo({ top, behavior: 'smooth' });
      };
      jumpToChapterRef.current = (idx) => scrollToProgress(CHAPTER_STOPS[idx] ?? 0);
      introEndY = st.end;
      // Page opened (or refreshed) already past the walkthrough: show the finished state now.
      if (st.progress >= 1) {
        tl.progress(1);
        emitNavHidden(false);
        window.setTimeout(() => window.dispatchEvent(new Event('vancel:intro-done')), 0);
      }

      // Gentle settle: if the visitor stops close to a chapter, ease onto it.
      const onScrollEnd = () => {
        if (!st.isActive) return;
        const s = st.progress;
        const nearest = CHAPTER_STOPS.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
        const gap = Math.abs(nearest - s);
        if (gap > 0.004 && gap < 0.03) scrollToProgress(nearest, 0.9);
      };
      ScrollTrigger.addEventListener('scrollEnd', onScrollEnd);

      // Push-through + diagonal cobalt light wipe:
      // the logo scale-pushes toward the camera (flying into the "V"), while a slanted band of
      // light sweeps across and cuts the landing layer away to reveal the 3D studio behind it.
      if (matchCutHeadlineRef.current) {
        tl.fromTo(
          matchCutHeadlineRef.current,
          { scale: 1, filter: 'blur(0px)' },
          { scale: 2.8, filter: 'blur(5px)', duration: 0.11, ease: 'power3.in' },
          0
        );
      }
      if (staticLandingRef.current) {
        const SKEW = 22; // horizontal lean of the wipe edge, in % of width
        const BAND = 6; // width of the light band, in % of width
        const wipe = { p: 0 };
        const applyWipe = () => {
          // e runs from fully-covered (-(SKEW+BAND)) to fully-revealed (100+SKEW-BAND)
          const e = -(SKEW + BAND) + wipe.p * (100 + SKEW * 2);
          const landing = staticLandingRef.current;
          const band = wipeBandRef.current;
          if (landing) {
            landing.style.clipPath =
              wipe.p >= 1
                ? 'polygon(0 0, 0 0, 0 0)'
                : `polygon(${e + SKEW + BAND}% 0, 100% 0, 100% 100%, ${e - SKEW + BAND}% 100%)`;
            // Fully wiped away: remove it from layout, so the logo's 3D scene and the silk
            // background (which pause when off-screen) stop rendering behind the walkthrough.
            // Scrolling back brings it back (display restored before the wipe reverses).
            landing.style.display = wipe.p >= 1 ? 'none' : '';
          }
          if (band) {
            band.style.opacity = wipe.p > 0.001 && wipe.p < 0.999 ? '1' : '0';
            band.style.clipPath = `polygon(${e + SKEW}% 0, ${e + SKEW + BAND}% 0, ${e - SKEW + BAND}% 100%, ${e - SKEW}% 100%)`;
          }
        };
        applyWipe();
        tl.to(wipe, { p: 1, duration: 0.09, ease: 'power3.inOut', onUpdate: applyWipe }, 0.03);
        tl.set(staticLandingRef.current, { pointerEvents: 'none' }, 0.12);
      }
      // The studio scene arrives slightly zoomed in and settles as the wipe passes
      if (canvasHostRef.current) {
        tl.fromTo(
          canvasHostRef.current,
          { scale: 1.14 },
          { scale: 1, duration: 0.13, ease: 'power2.out' },
          0.03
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
        // Hand-over to the hero (0.78 -> 1): no sprint. The camera eases back (the robot shrinks
        // away) while it dissolves into light; the layers then part to reveal the hero.
        .to(rigState, { flight: 0.9, roll: 0, fov: 54, duration: 0.14, ease: 'power2.inOut' }, 0.78)
        .to(rigState, { disintegrate: 1.0, duration: 0.14, ease: 'power1.inOut' }, 0.82)
        .to(rigState, { transition: 1.0, duration: 0.12, ease: 'power1.inOut' }, 0.84)
        .to(rigState, { spotlight: 0.72, duration: 0.14, ease: 'power2.out' }, 0.04)
        .to(rigState, { spotlight: 1.0, duration: 0.08, ease: 'power2.out' }, 0.76);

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

      // Push-through into the hero: captions step aside, the scene zooms past the viewer and
      // softens, the dark studio thins out, and the hero (which zooms in to meet it) shows through.
      if (uiLayerRef.current) {
        tl.to(uiLayerRef.current, { opacity: 0, y: -24, duration: 0.05, ease: 'power2.in' }, 0.78);
      }
      [curveSvgRef.current, railRef.current, skipRef.current].forEach((el) => {
        if (el) tl.to(el, { opacity: 0, duration: 0.04, ease: 'power1.in' }, 0.8);
      });
      // Layered parallax hand-over. Each layer leaves at its own speed, nearest first:
      //  1. the robot layer rises and recedes fast as it dissolves (gone before the hero shows),
      //  2. the dark studio lifts like a curtain, slower, with a feathered lower edge,
      //  3. the hero rises in from below underneath it (HeroSection).
      if (canvasHostRef.current) {
        tl.to(
          canvasHostRef.current,
          { yPercent: -45, scale: 0.82, opacity: 0, duration: 0.085, ease: 'power2.in' },
          0.79
        );
      }
      if (darkBackdropRef.current) {
        tl.to(darkBackdropRef.current, { yPercent: -100, duration: 0.14, ease: 'power3.inOut' }, 0.85);
      }

      if (sectionRef.current) {
        tl.to(
          sectionRef.current,
          { opacity: 0, pointerEvents: 'none', duration: 0.01, ease: 'none' },
          0.99
        );
      }
      goHome = () => {
        progressTween?.kill();
        // Through Lenis (immediate) when it is running, so its own smoothing can't pull us back.
        const detail = { top: st.end + 2, immediate: true, handled: false };
        window.dispatchEvent(new CustomEvent('vancel:scroll-to', { detail }));
        if (!detail.handled) window.scrollTo(0, st.end + 2);
        tl.progress(1);
        ScrollTrigger.update();
        window.dispatchEvent(new Event('vancel:intro-done'));
      };
      skipIntroRef.current = () => goHome?.();

      return () => ScrollTrigger.removeEventListener('scrollEnd', onScrollEnd);
    }, sectionRef);

    let inView = true;
    let raf = 0;

    const renderLoop = (t: number) => {
      if (!inView || !renderer || !world) {
        raf = 0;
        return;
      }
      const { scene, studioEnv, humanoid, particles, neuralAndMarquee } = world;

      // The trigger only reports velocity while scrolling, so let it decay between reports.
      motionTarget *= 0.92;
      motion += (motionTarget - motion) * 0.08;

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
        const runnerX = 2.6 + pr * 3.4;
        const runnerY = -0.35;
        const runnerZ = -31.8;
        humanoid.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        humanoid.root.lookAt(runnerX + 2.0, runnerY - 1.25, runnerZ);
      } else if (inSprintFinale) {
        const runnerX = RUN_START_X + ms * RUN_DISTANCE;
        const runnerY = -0.35;
        const runnerZ = -31.8;
        humanoid.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        humanoid.root.lookAt(runnerX + 1.5, runnerY - 1.25, runnerZ);
      } else {
        humanoid.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
        humanoid.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
      }

      // Lean into the run a little more the faster the visitor scrolls.
      humanoid.root.rotateX(Math.min(1, u / 0.12) * (0.03 + motion * 0.11));

      humanoid.updatePose(t, u, ms, pr, motion);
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
      neuralAndMarquee.updateMarquee(ms, inSprintFinale, pr, cameraRig.camera);

      // Flat full-screen Beat 2 LLM Weight Matrix drawn behind the 3D robot canvas
      const wCanvas = weightCanvasRef.current;
      if (wCanvas && u >= 0.44 && u < 0.68 && !inSprintFinale) {
        const wCtx = wCanvas.getContext('2d');
        if (wCtx) {
          const targetW = Math.max(640, Math.round(host.clientWidth || window.innerWidth));
          const targetH = Math.max(360, Math.round(host.clientHeight || window.innerHeight));
          if (wCanvas.width !== targetW || wCanvas.height !== targetH) {
            wCanvas.width = targetW;
            wCanvas.height = targetH;
          }
          wCtx.fillStyle = '#000000';
          wCtx.fillRect(0, 0, targetW, targetH);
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
          const cols = Math.ceil((targetW - 48) / 134);
          const rows = Math.ceil((targetH - 88) / 35);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const seed = (r * 13 + c * 7 + 1) * 0.173;
              const raw = 9.9999 - ((tick * (0.45 + (c % 3) * 0.22) + seed * 10) % 19.9998);
              const formatted = (raw >= 0 ? ' ' : '') + raw.toFixed(4);
              const brightness = 0.08 + ((r + c + Math.floor(tick * 4)) % 5) * 0.06;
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

    // Download the robot model quietly once the logo is playing; build the 3D world once the
    // logo has finished and the browser is idle (with a safety net in case either never fires).
    const stopPreload = whenIntroClockStarted(() => {
      preloadRobotModel().catch(() => undefined);
    });
    let idleHandle = 0;
    const stopWaiting = whenIntroClockDone(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(buildIfInIntro, { timeout: 900 });
      } else {
        idleHandle = window.setTimeout(buildIfInIntro, 120);
      }
    });
    const fallbackBuild = window.setTimeout(buildIfInIntro, 6000);

    let refreshTimer = 0;
    const applyResize = () => {
      if (!renderer || !host) return;
      const nw = window.innerWidth || host.clientWidth;
      const nh = window.innerHeight || host.clientHeight;
      renderer.setPixelRatio(renderPixelRatio());
      cameraRig.camera.aspect = nw / nh;
      cameraRig.camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    const onResize = () => {
      applyResize();
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        applyResize();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onResize);

    // "Home" in the navbar: skip the intro and land on the home section.
    const onGoHome = (e: Event) => {
      if (!goHome) return;
      goHome();
      (e as CustomEvent<{ handled: boolean }>).detail.handled = true;
    };
    window.addEventListener('vancel:go-home', onGoHome);
    // Arriving via "Home" (or /#home): land on the hero straight away, never showing the intro.
    let hashTimer = 0;
    if (takeHomeLanding()) {
      if (sectionRef.current) sectionRef.current.style.opacity = '0';
      hashTimer = window.requestAnimationFrame(() => {
        hashTimer = window.requestAnimationFrame(() => {
          // Un-hide in the same frame the timeline jumps to its end: the timeline then records
          // "visible" as the intro's starting state, so scrolling back up replays the walkthrough.
          if (sectionRef.current) sectionRef.current.style.opacity = '';
          goHome?.();
          const hash = window.location.hash;
          if (hash !== '#home') jumpToSection(hash);
        });
      });
    }

    return () => {
      emitNavHidden(false);
      observer.disconnect();
      window.clearTimeout(refreshTimer);
      window.cancelAnimationFrame(hashTimer);
      window.removeEventListener('vancel:go-home', onGoHome);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onResize);
      window.cancelAnimationFrame(raf);
      ctx.revert();
      disposed = true;
      stopPreload();
      stopWaiting();
      window.clearTimeout(fallbackBuild);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleHandle);
      window.clearTimeout(idleHandle);
      world?.studioEnv.dispose();
      world?.humanoid.dispose();
      world?.particles.dispose();
      world?.neuralAndMarquee.dispose();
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
      className="intro-fonts pointer-events-none absolute top-0 inset-x-0 z-40 h-[100dvh] w-full bg-transparent text-white overflow-hidden select-none"
    >
      <div
        ref={frameRef}
        className="relative h-full w-full bg-transparent overflow-hidden will-change-transform"
      >
        {/* Dark studio backdrop (wipes off to the left on robot's right turn to reveal HeroSection) */}
        <div
          ref={darkBackdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[#05070B] will-change-transform after:absolute after:inset-x-0 after:top-full after:h-[40vh] after:bg-gradient-to-b after:from-[#05070B] after:to-transparent after:content-['']"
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
            activeBeat === 1 && !exiting ? 'opacity-100' : 'opacity-0'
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
            activeBeat === 1 && !exiting ? 'opacity-100' : 'opacity-0'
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
            activeBeat === 2 && !exiting ? 'opacity-100' : 'opacity-0'
          }`}
        />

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
        <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-10 will-change-transform" />

        {/* Landing Page: Obsidian Precision Ignition Brand Opening */}
        <div
          ref={staticLandingRef}
          className="pointer-events-auto absolute inset-0 z-[25] bg-[#06070A] flex items-center justify-center will-change-transform"
        >
          <div
            ref={matchCutHeadlineRef}
            className="relative w-full h-full will-change-transform"
          >
            <VancelLogoIntro />
          </div>
        </div>

        {/* Cobalt light band that travels with the wipe edge */}
        <div
          ref={wipeBandRef}
          aria-hidden="true"
          style={{ opacity: 0, clipPath: 'polygon(0 0, 0 0, 0 0)' }}
          className="pointer-events-none absolute inset-0 z-[26] bg-[linear-gradient(90deg,rgba(37,99,235,0)_0%,rgba(96,165,250,0.9)_55%,#ffffff_100%)]"
        />

        {/* Top minimal timeline hairline */}
        <div
          style={{ opacity: introShown ? 1 : 0, transition: 'opacity 1s ease-out' }}
          className="pointer-events-none absolute top-0 inset-x-0 z-30 h-[2px] bg-white/10"
        >
          <div ref={progressBarRef} className="h-full w-full scale-x-0 bg-cobalt origin-left" />
        </div>

        {/* Soft left-side editorial gradient so text owns the foreground while the 3D scene supports */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[18] transition-opacity duration-500 bg-[linear-gradient(180deg,transparent_38%,rgba(5,7,11,0.90)_100%)] md:bg-[linear-gradient(90deg,rgba(5,7,11,0.92)_0%,rgba(5,7,11,0.72)_42%,rgba(5,7,11,0.18)_74%,transparent_100%)] ${
            exiting ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Layer 3: Locked Editorial Column (bottom-left on mobile, left-third vertically centered on desktop) */}
        <div
          ref={uiLayerRef}
          className={`pointer-events-none absolute inset-0 z-20 w-full h-full max-w-site mx-auto px-6 md:px-14 flex items-end pb-14 md:items-center md:pb-0 justify-start text-left transition-opacity duration-500 ease-expo will-change-transform ${
            exiting ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="relative w-full max-w-[620px] min-h-[260px] md:min-h-[340px]">
            {!exiting && WALKTHROUGH_BEATS.map((beat, idx) => {
              const isActive = idx === activeBeat;
              const isPast = idx < activeBeat;
              return (
                <div
                  key={beat.id}
                  className={`absolute inset-0 flex flex-col justify-end md:justify-center items-start ${
                    isActive ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden pb-1">
                    <span
                      className={`inline-block font-mono text-[11px] tracking-[0.28em] uppercase text-cobalt-soft transition-all duration-500 ease-expo ${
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

                  <h2
                    aria-label={beat.headline}
                    className="mt-3 pb-2 font-display font-semibold tracking-[-0.035em] leading-[1.1] text-white text-[clamp(1.85rem,3.6vw,3.35rem)]"
                  >
                    {/* Word-by-word reveal, each word rising out of its own mask */}
                    {beat.headline.split(' ').map((word, wi) => (
                      <span key={wi} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                        <span
                          style={{ transitionDelay: isActive ? `${80 + wi * 55}ms` : '0ms' }}
                          className={`inline-block transition-all duration-700 ease-expo ${
                            isActive
                              ? 'opacity-100 translate-y-0'
                              : isPast
                                ? 'opacity-0 -translate-y-full'
                                : 'opacity-0 translate-y-full'
                          }`}
                        >
                          {word}
                          {'\u00A0'}
                        </span>
                      </span>
                    ))}
                  </h2>

                  <div className="mt-3 overflow-hidden pb-1.5">
                    <p
                      style={{ transitionDelay: isActive ? `${160 + beat.headline.split(' ').length * 55}ms` : '0ms' }}
                      className={`text-sm sm:text-base md:text-lg leading-[1.6] text-slate-200 max-w-[44ch] transition-all duration-500 ease-expo ${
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
          ref={curveSvgRef}
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMid slice"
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

        {/* Chapter rail: click a chapter to glide to it; the bar fills as the chapter plays */}
        <nav
          ref={railRef}
          aria-label="Walkthrough chapters"
          className="pointer-events-auto hidden sm:flex flex-col items-end gap-1 absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-[22] font-mono text-[10px]"
        >
          {WALKTHROUGH_BEATS.map((beat, idx) => {
            const isActive = idx === activeBeat && !exiting;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToChapterRef.current(idx)}
                aria-label={`Go to chapter ${idx}: ${beat.headline}`}
                aria-current={isActive ? 'step' : undefined}
                className="group flex items-center gap-3 rounded-full py-1.5 pl-3 pr-1"
              >
                <span
                  className={`max-w-0 overflow-hidden whitespace-nowrap uppercase tracking-[0.2em] text-slate-300 opacity-0 transition-all duration-500 ease-expo group-hover:max-w-[16rem] group-hover:opacity-100 ${
                    isActive ? 'max-w-[16rem] opacity-100' : ''
                  }`}
                >
                  {beat.id === 'entry' ? 'Intro' : beat.eyebrow.split('// ')[1]}
                </span>
                <span
                  className={`transition-colors duration-300 ${
                    isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-200'
                  }`}
                >
                  0{idx}
                </span>
                <span
                  className={`relative h-[2px] overflow-hidden rounded-full bg-white/20 transition-all duration-500 ease-expo ${
                    isActive ? 'w-10' : 'w-4 group-hover:w-6'
                  }`}
                >
                  <span
                    ref={(el) => {
                      railFillRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 origin-left scale-x-0 bg-cobalt-soft"
                  />
                </span>
              </button>
            );
          })}
        </nav>

        {/* Skip, for returning visitors */}
        <button
          ref={skipRef}
          type="button"
          onClick={() => skipIntroRef.current()}
          style={{ opacity: introShown ? undefined : 0, transition: 'opacity 1s ease-out' }}
          className="touch-target pointer-events-auto absolute bottom-6 right-6 md:bottom-8 md:right-10 z-[40] inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-medium tracking-wide text-slate-200 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
        >
          Skip intro
          <span aria-hidden="true">→</span>
        </button>

      </div>
    </section>
  );
}
