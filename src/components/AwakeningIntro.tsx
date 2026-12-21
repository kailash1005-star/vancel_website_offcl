import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

const METER_ROWS = [
  { label: 'PRIVATE AI', level: 22 },
  { label: 'DATA ENGINEERING', level: 20 },
  { label: 'AI SAFETY', level: 22 },
  { label: 'ORCHESTRATION', level: 19 },
  { label: 'GOVERNANCE', level: 22 },
] as const;

const PREFLIGHT_ROWS = [
  { key: 'INFRASTRUCTURE', status: 'LOCAL' },
  { key: 'DATA PIPELINES', status: 'READY' },
  { key: 'SAFETY CONTROLS', status: 'ARMED' },
  { key: 'PERIMETER', status: 'SEALED' },
] as const;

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

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(226,232,240,0.65)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Builds an articulated 3D spectral figure (inspired by 0:09–0:31 of the reference)
 * using Three.js geometry + dual chromatic aberration particle/wire passes.
 */
function createSpectralFigure(
  material: THREE.PointsMaterial,
  wireMaterial: THREE.LineBasicMaterial
) {
  const root = new THREE.Group();
  const samplePoints: number[] = [];

  const sampleMesh = (geo: THREE.BufferGeometry, ox: number, oy: number, oz: number) => {
    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      samplePoints.push(pos.getX(i) + ox, pos.getY(i) + oy, pos.getZ(i) + oz);
    }
    geo.dispose();
  };

  // Head, neck, torso, pelvis
  sampleMesh(new THREE.IcosahedronGeometry(0.24, 2), 0, 1.38, 0);
  sampleMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 12, 2), 0, 1.12, 0);
  sampleMesh(new THREE.CylinderGeometry(0.36, 0.24, 0.82, 18, 6), 0, 0.62, 0);
  sampleMesh(new THREE.CylinderGeometry(0.24, 0.22, 0.26, 16, 3), 0, 0.12, 0);

  // Left & Right Arms (articulated stride pose)
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 10, 4), -0.44, 0.72, 0.08);
  sampleMesh(new THREE.CylinderGeometry(0.07, 0.055, 0.5, 10, 4), -0.48, 0.28, 0.22);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 10, 4), 0.44, 0.72, -0.08);
  sampleMesh(new THREE.CylinderGeometry(0.07, 0.055, 0.5, 10, 4), 0.48, 0.28, -0.18);

  // Left & Right Legs (striding forward)
  sampleMesh(new THREE.CylinderGeometry(0.12, 0.095, 0.66, 12, 4), -0.17, -0.34, 0.14);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.065, 0.66, 12, 4), -0.18, -0.92, 0.02);
  sampleMesh(new THREE.CylinderGeometry(0.12, 0.095, 0.66, 12, 4), 0.17, -0.34, -0.14);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.065, 0.66, 12, 4), 0.18, -0.92, -0.24);

  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.Float32BufferAttribute(samplePoints, 3));
  const cloud = new THREE.Points(cloudGeo, material);
  root.add(cloud);

  // Subtle geometric orbital telemetry rings around torso
  const ringGeo = new THREE.TorusGeometry(0.62, 0.008, 8, 48);
  const ringWire = new THREE.WireframeGeometry(ringGeo);
  ringGeo.dispose();
  const ring = new THREE.LineSegments(ringWire, wireMaterial);
  ring.rotation.x = Math.PI * 0.42;
  ring.position.y = 0.55;
  root.add(ring);

  return { root, cloudGeo, ringWire };
}

/**
 * Scene 01 — The Awakening (0:09–0:31 Reference Choreography):
 * Beat 1: Preflight HUD + Framed 3D spectral figure
 * Beat 2: Code matrix + oversized kinetic perspective typography
 * Beat 3: Multi-instance film pull-back -> VANCEL reveal -> Homepage
 */
export function AwakeningIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return !window.sessionStorage.getItem('vancel_awakened');
  });
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [meterStep, setMeterStep] = useState(0);
  const [preflightStep, setPreflightStep] = useState(0);

  const isExitingRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const kineticLine1Ref = useRef<HTMLDivElement>(null);
  const kineticLine2Ref = useRef<HTMLDivElement>(null);
  const kineticLine3Ref = useRef<HTMLDivElement>(null);
  const vancelRevealRef = useRef<HTMLDivElement>(null);

  const shouldShow = visible && !reducedMotion;

  const dismiss = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;
    window.sessionStorage.setItem('vancel_awakened', '1');
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        scale: 1.02,
        duration: 0.55,
        ease: 'expo.inOut',
        onComplete: () => setVisible(false),
      });
    } else {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    if (!shouldShow || !canvasHostRef.current) return;

    const host = canvasHostRef.current;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const fallbackTimer = window.setTimeout(dismiss, 0);
      return () => window.clearTimeout(fallbackTimer);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 5.1);

    const spriteTex = createSoftGlowTexture();

    // Main white/ice core figure + dual chromatic aberration passes (warm magenta & cyan-blue)
    const matCore = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.068,
      map: spriteTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const matChromaWarm = new THREE.PointsMaterial({
      color: 0xf472b6,
      size: 0.095,
      map: spriteTex,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const matChromaCool = new THREE.PointsMaterial({
      color: 0x3b82f6,
      size: 0.095,
      map: spriteTex,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.35,
    });

    const stageGroup = new THREE.Group();
    const figMain = createSpectralFigure(matCore, wireMat);
    const figWarm = createSpectralFigure(matChromaWarm, wireMat);
    const figCool = createSpectralFigure(matChromaCool, wireMat);
    figWarm.root.position.set(-0.045, 0, -0.02);
    figCool.root.position.set(0.045, 0, -0.02);

    const heroFigure = new THREE.Group();
    heroFigure.add(figWarm.root, figCool.root, figMain.root);
    heroFigure.position.set(1.25, -0.05, 0);
    stageGroup.add(heroFigure);

    // Extra side figures for Beat 3 pull-back (0:25-0:28 reference)
    const echoLeft = createSpectralFigure(matChromaCool, wireMat);
    const echoRight = createSpectralFigure(matChromaWarm, wireMat);
    echoLeft.root.position.set(-2.15, -0.05, -0.4);
    echoRight.root.position.set(2.15, -0.05, -0.4);
    echoLeft.root.scale.setScalar(0.001);
    echoRight.root.scale.setScalar(0.001);
    stageGroup.add(echoLeft.root, echoRight.root);

    scene.add(stageGroup);

    // Timeline matching 0:09 -> 0:31 pacing compressed to ~5.2s
    const animState = {
      camZ: 4.8,
      figX: 1.25,
      echoScale: 0.001,
      spinBoost: 1,
    };

    const tl = gsap.timeline();

    // Beat 1 timers (0.0s -> 1.8s): meter bars & preflight checklist
    const t1 = window.setTimeout(() => setMeterStep(1), 160);
    const t2 = window.setTimeout(() => setMeterStep(2), 360);
    const t3 = window.setTimeout(() => setPreflightStep(1), 720);
    const t4 = window.setTimeout(() => setPreflightStep(2), 1020);
    const t5 = window.setTimeout(() => setPreflightStep(4), 1340);
    const tPhase2 = window.setTimeout(() => setPhase(2), 1850);
    const tPhase3 = window.setTimeout(() => setPhase(3), 3650);

    // Beat 2 camera & figure center shift (1.85s -> 3.65s)
    tl.to(animState, { figX: 0, camZ: 4.15, spinBoost: 1.8, duration: 0.7, ease: 'expo.inOut' }, 1.85);

    if (kineticLine1Ref.current) {
      tl.fromTo(
        kineticLine1Ref.current,
        { xPercent: 55, opacity: 0 },
        { xPercent: -35, opacity: 1, duration: 0.9, ease: 'power2.out' },
        1.9
      ).to(kineticLine1Ref.current, { opacity: 0, duration: 0.25 }, 2.65);
    }

    if (kineticLine2Ref.current) {
      tl.fromTo(
        kineticLine2Ref.current,
        { xPercent: -45, opacity: 0 },
        { xPercent: 20, opacity: 1, duration: 0.95, ease: 'power2.out' },
        2.45
      ).to(kineticLine2Ref.current, { opacity: 0, duration: 0.25 }, 3.25);
    }

    if (kineticLine3Ref.current) {
      tl.fromTo(
        kineticLine3Ref.current,
        { scale: 1.35, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.55, ease: 'expo.out' },
        3.1
      ).to(kineticLine3Ref.current, { opacity: 0, duration: 0.25 }, 3.58);
    }

    // Beat 3 pull-back & multi-node reveal (3.65s -> 5.15s)
    tl.to(
      animState,
      { camZ: 6.4, echoScale: 0.88, spinBoost: 0.7, duration: 0.85, ease: 'expo.out' },
      3.65
    );

    if (vancelRevealRef.current) {
      tl.fromTo(
        vancelRevealRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' },
        3.95
      );
    }

    const autoExit = window.setTimeout(() => {
      dismiss();
    }, 5200);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      if (!renderer || !host) return;
      const nw = host.clientWidth || window.innerWidth;
      const nh = host.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const renderLoop = (t: number) => {
      camera.position.z = animState.camZ;
      heroFigure.position.x = animState.figX;

      const rot = t * 0.0011 * animState.spinBoost;
      heroFigure.rotation.y = rot;
      heroFigure.position.y = -0.05 + Math.sin(t * 0.006) * 0.05;

      echoLeft.root.scale.setScalar(animState.echoScale);
      echoRight.root.scale.setScalar(animState.echoScale);
      echoLeft.root.rotation.y = rot + 0.4;
      echoRight.root.rotation.y = rot - 0.4;

      renderer?.render(scene, camera);
      raf = window.requestAnimationFrame(renderLoop);
    };
    raf = window.requestAnimationFrame(renderLoop);

    return () => {
      [t1, t2, t3, t4, t5, tPhase2, tPhase3, autoExit].forEach(window.clearTimeout);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(raf);
      tl.kill();
      [figMain, figWarm, figCool, echoLeft, echoRight].forEach((f) => {
        f.cloudGeo.dispose();
        f.ringWire.dispose();
      });
      matCore.dispose();
      matChromaWarm.dispose();
      matChromaCool.dispose();
      wireMat.dispose();
      spriteTex.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [shouldShow, dismiss]);

  if (!shouldShow) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label="Vancel opening sequence"
      className="fixed inset-0 z-[100] bg-black text-white overflow-hidden select-none font-mono"
    >
      {/* Subtle CRT scanlines + film grain */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
        }}
        className="pointer-events-none absolute inset-0 z-30 opacity-60"
      />

      {/* Beat 2 Scrolling Code Matrix Backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 text-[10px] leading-5 text-slate-400/35 transition-opacity duration-300 ${
          phase === 2 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {Array.from({ length: 4 }).map((_, colIdx) => (
          <div key={colIdx} className="space-y-1.5 overflow-hidden">
            {CODE_LINES.map((line, lineIdx) => (
              <div key={`${colIdx}-${lineIdx}`} className="truncate">
                {line}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Beat 2 Kinetic Oversized Typography (behind/around 3D figure) */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
        <div
          ref={kineticLine1Ref}
          className="opacity-0 whitespace-nowrap font-display font-bold tracking-[-0.04em] text-[clamp(4rem,13vw,11rem)] text-white/95"
        >
          PRIVATE AI
        </div>
        <div
          ref={kineticLine2Ref}
          className="opacity-0 absolute whitespace-nowrap font-display font-bold tracking-[-0.04em] text-[clamp(3.2rem,10vw,8.5rem)] text-white/90 [transform:perspective(800px)_rotateY(-12deg)_rotateZ(-4deg)]"
        >
          YOUR INFRASTRUCTURE
        </div>
        <div
          ref={kineticLine3Ref}
          className="opacity-0 absolute whitespace-nowrap font-display font-bold tracking-[-0.04em] text-[clamp(3.5rem,11vw,9.5rem)] text-cobalt-soft"
        >
          SAFE BY DESIGN
        </div>
      </div>

      {/* Three.js 3D Spectral Figure Canvas */}
      <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-20" />

      {/* Beat 1: Left Diagnostic / Preflight HUD + Right Frame Border (0:09-0:12 reference) */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 max-w-site mx-auto px-6 md:px-14 flex items-center justify-between transition-opacity duration-300 ${
          phase === 1 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Left HUD Column */}
        <div className="max-w-md space-y-6">
          <div className="border border-white/25 bg-black/80 p-4 md:p-5 space-y-2.5 text-[11px] tracking-[0.14em]">
            {preflightStep === 0 ? (
              METER_ROWS.map((row, idx) => {
                const filled = meterStep >= 2 ? row.level : meterStep === 1 ? Math.floor(row.level * 0.55) : 4 + idx;
                return (
                  <div key={row.label} className="flex items-center justify-between gap-6">
                    <span className="text-slate-300">{row.label}</span>
                    <span className="text-white tracking-[0.06em]">
                      {'|'.repeat(filled)}
                      <span className="text-white/20">{'|'.repeat(24 - filled)}</span>
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="space-y-1.5">
                <div className="text-white mb-2">PREFLIGHT</div>
                {PREFLIGHT_ROWS.map((row, idx) => (
                  <div key={row.key} className="flex items-center justify-between gap-8 text-slate-300">
                    <span>&gt; {row.key}</span>
                    <span className={preflightStep > idx ? 'text-white' : 'text-white/25'}>
                      {preflightStep > idx ? row.status : '...'}
                    </span>
                  </div>
                ))}
                {preflightStep >= 4 && (
                  <div className="pt-2 text-cobalt-soft tracking-[0.18em]">READY FOR RUN</div>
                )}
              </div>
            )}
          </div>

          <div className="font-display text-3xl md:text-5xl font-semibold tracking-[0.14em] text-white">
            VANCEL-01
          </div>
        </div>

        {/* Right Framed Viewport Label */}
        <div className="hidden md:block relative w-[360px] lg:w-[420px] h-[440px] border border-white/30">
          <span className="absolute -top-3 left-3 bg-white text-black px-2 py-0.5 text-[10px] tracking-widest">
            CORE 1.0
          </span>
        </div>
      </div>

      {/* Beat 3: Film Divider Lines + VANCEL Identity Reveal (0:25-0:30 reference) */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-400 ${
          phase === 3 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Subtle vertical film strip markers */}
        <div className="absolute inset-y-0 left-1/3 w-px bg-amber-200/20" />
        <div className="absolute inset-y-0 left-2/3 w-px bg-amber-200/20" />

        <div
          ref={vancelRevealRef}
          className="opacity-0 absolute bottom-14 inset-x-0 flex flex-col items-center text-center gap-2 px-6"
        >
          <span className="font-display text-3xl md:text-5xl font-bold tracking-[0.28em] text-white">
            VANCEL
          </span>
          <span className="text-[11px] tracking-[0.28em] text-cobalt-soft">
            YOUR DATA. YOUR MODELS. YOUR INTELLIGENCE.
          </span>
        </div>
      </div>

      {/* Bottom-right Skip / Press to Start control */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-6 right-6 z-40 border border-white/30 bg-black/85 px-4 py-2 text-[11px] tracking-[0.2em] uppercase text-slate-200 hover:border-white hover:bg-white hover:text-black transition-colors"
      >
        ENTER &gt; TO START
      </button>
    </div>
  );
}
