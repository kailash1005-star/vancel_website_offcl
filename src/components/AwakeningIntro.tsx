import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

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

const BAR_SERIES = [38, 62, 48, 84, 71, 92, 56, 78, 95, 64, 88, 52, 74, 90, 68, 82, 59, 96, 72, 85];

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

  sampleMesh(new THREE.IcosahedronGeometry(0.24, 2), 0, 1.38, 0);
  sampleMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 12, 2), 0, 1.12, 0);
  sampleMesh(new THREE.CylinderGeometry(0.36, 0.24, 0.82, 18, 6), 0, 0.62, 0);
  sampleMesh(new THREE.CylinderGeometry(0.24, 0.22, 0.26, 16, 3), 0, 0.12, 0);

  sampleMesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 10, 4), -0.44, 0.72, 0.08);
  sampleMesh(new THREE.CylinderGeometry(0.07, 0.055, 0.5, 10, 4), -0.48, 0.28, 0.22);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 10, 4), 0.44, 0.72, -0.08);
  sampleMesh(new THREE.CylinderGeometry(0.07, 0.055, 0.5, 10, 4), 0.48, 0.28, -0.18);

  sampleMesh(new THREE.CylinderGeometry(0.12, 0.095, 0.66, 12, 4), -0.17, -0.34, 0.14);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.065, 0.66, 12, 4), -0.18, -0.92, 0.02);
  sampleMesh(new THREE.CylinderGeometry(0.12, 0.095, 0.66, 12, 4), 0.17, -0.34, -0.14);
  sampleMesh(new THREE.CylinderGeometry(0.09, 0.065, 0.66, 12, 4), 0.18, -0.92, -0.24);

  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.Float32BufferAttribute(samplePoints, 3));
  const cloud = new THREE.Points(cloudGeo, material);
  root.add(cloud);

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
 * Scroll-driven Three.js + GSAP ScrollTrigger + Lenis Cinematic Intro:
 * Replaces the click-gate with smooth scroll-scrubbed progression into the Hero.
 */
export function AwakeningIntro() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [meterStep, setMeterStep] = useState(0);
  const [preflightStep, setPreflightStep] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const lightBridgeRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const kineticLine1Ref = useRef<HTMLDivElement>(null);
  const kineticLine2Ref = useRef<HTMLDivElement>(null);
  const kineticLine3Ref = useRef<HTMLDivElement>(null);
  const vancelRevealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !canvasHostRef.current) return;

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
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 5.0);

    const spriteTex = createSoftGlowTexture();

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

    const echoLeft = createSpectralFigure(matChromaCool, wireMat);
    const echoRight = createSpectralFigure(matChromaWarm, wireMat);
    echoLeft.root.position.set(-2.15, -0.05, -0.4);
    echoRight.root.position.set(2.15, -0.05, -0.4);
    echoLeft.root.scale.setScalar(0.001);
    echoRight.root.scale.setScalar(0.001);
    stageGroup.add(echoLeft.root, echoRight.root);
    scene.add(stageGroup);

    // Background 3D Neural Network Web (Z = -1.8 to -5.2)
    const netCount = 96;
    const netCoords = new Float32Array(netCount * 3);
    for (let i = 0; i < netCount; i++) {
      netCoords[i * 3] = (Math.random() - 0.5) * 11.5;
      netCoords[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      netCoords[i * 3 + 2] = -1.8 - Math.random() * 3.4;
    }
    const netLineCoords: number[] = [];
    for (let i = 0; i < netCount; i++) {
      for (let j = i + 1; j < netCount; j++) {
        const dx = netCoords[i * 3] - netCoords[j * 3];
        const dy = netCoords[i * 3 + 1] - netCoords[j * 3 + 1];
        const dz = netCoords[i * 3 + 2] - netCoords[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < 3.1) {
          netLineCoords.push(
            netCoords[i * 3],
            netCoords[i * 3 + 1],
            netCoords[i * 3 + 2],
            netCoords[j * 3],
            netCoords[j * 3 + 1],
            netCoords[j * 3 + 2]
          );
        }
      }
    }
    const netPtsGeo = new THREE.BufferGeometry();
    netPtsGeo.setAttribute('position', new THREE.BufferAttribute(netCoords, 3));
    const netPtsMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.055,
      map: spriteTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const netLinesGeo = new THREE.BufferGeometry();
    netLinesGeo.setAttribute('position', new THREE.Float32BufferAttribute(netLineCoords, 3));
    const netLinesMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
    });
    const bgNeuralGroup = new THREE.Group();
    bgNeuralGroup.add(new THREE.Points(netPtsGeo, netPtsMat));
    bgNeuralGroup.add(new THREE.LineSegments(netLinesGeo, netLinesMat));
    scene.add(bgNeuralGroup);

    const animState = {
      camZ: 5.0,
      figX: 1.25,
      echoScale: 0.001,
      spinBoost: 1,
    };

    const emitNavHidden = (hidden: boolean) => {
      window.dispatchEvent(new CustomEvent('vancel:deck-nav', { detail: { hidden } }));
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=240%',
          pin: true,
          pinSpacing: true,
          scrub: 0.75,
          anticipatePin: 1,
          onEnter: () => emitNavHidden(true),
          onLeave: () => emitNavHidden(false),
          onEnterBack: () => emitNavHidden(true),
          onLeaveBack: () => emitNavHidden(false),
          onUpdate: (self) => {
            const p = self.progress;
            setMeterStep(p < 0.05 ? 0 : p < 0.11 ? 1 : 2);
            setPreflightStep(p < 0.14 ? 0 : p < 0.19 ? 1 : p < 0.24 ? 2 : p < 0.28 ? 3 : 4);
            setPhase(p < 0.32 ? 1 : p < 0.68 ? 2 : 3);
            if (p > 0.88) emitNavHidden(false);
            else if (self.isActive) emitNavHidden(true);
          },
        },
      });

      if (scrollCueRef.current) {
        tl.to(scrollCueRef.current, { opacity: 0, duration: 0.08 }, 0.02);
      }

      // Beat 1 -> Beat 2 camera push-in & center shift (0.30 -> 0.40)
      tl.to(
        animState,
        { figX: 0, camZ: 4.05, spinBoost: 1.75, duration: 0.12, ease: 'power2.inOut' },
        0.30
      );

      if (kineticLine1Ref.current) {
        tl.fromTo(
          kineticLine1Ref.current,
          { xPercent: 55, opacity: 0 },
          { xPercent: -30, opacity: 1, duration: 0.14, ease: 'power2.out' },
          0.34
        ).to(kineticLine1Ref.current, { opacity: 0, duration: 0.04 }, 0.46);
      }

      if (kineticLine2Ref.current) {
        tl.fromTo(
          kineticLine2Ref.current,
          { xPercent: -45, opacity: 0 },
          { xPercent: 22, opacity: 1, duration: 0.15, ease: 'power2.out' },
          0.46
        ).to(kineticLine2Ref.current, { opacity: 0, duration: 0.04 }, 0.59);
      }

      if (kineticLine3Ref.current) {
        tl.fromTo(
          kineticLine3Ref.current,
          { scale: 1.32, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.1, ease: 'power2.out' },
          0.58
        ).to(kineticLine3Ref.current, { opacity: 0, duration: 0.04 }, 0.67);
      }

      // Beat 3 pull-back + side echoes + VANCEL reveal (0.68 -> 0.88)
      tl.to(
        animState,
        { camZ: 6.6, echoScale: 0.9, spinBoost: 0.65, duration: 0.16, ease: 'power2.out' },
        0.68
      );

      if (vancelRevealRef.current) {
        tl.fromTo(
          vancelRevealRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
          0.72
        );
      }

      // Seamless luminance cross-bridge into #F4F7FB Hero (0.86 -> 1.0)
      if (lightBridgeRef.current) {
        tl.to(
          lightBridgeRef.current,
          { opacity: 1, duration: 0.14, ease: 'power2.inOut' },
          0.86
        );
      }
    }, sectionRef);

    let inView = true;
    let raf = 0;

    const renderLoop = (t: number) => {
      if (!inView) {
        raf = 0;
        return;
      }
      camera.position.z = animState.camZ;
      heroFigure.position.x = animState.figX;

      const rot = t * 0.00095 * animState.spinBoost;
      heroFigure.rotation.y = rot;
      heroFigure.position.y = -0.05 + Math.sin(t * 0.005) * 0.05;

      echoLeft.root.scale.setScalar(animState.echoScale);
      echoRight.root.scale.setScalar(animState.echoScale);
      echoLeft.root.rotation.y = rot + 0.4;
      echoRight.root.rotation.y = rot - 0.4;

      bgNeuralGroup.rotation.y = t * 0.00012;
      bgNeuralGroup.rotation.x = Math.sin(t * 0.00009) * 0.08;

      renderer?.render(scene, camera);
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
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      emitNavHidden(false);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(raf);
      ctx.revert();
      [figMain, figWarm, figCool, echoLeft, echoRight].forEach((f) => {
        f.cloudGeo.dispose();
        f.ringWire.dispose();
      });
      netPtsGeo.dispose();
      netPtsMat.dispose();
      netLinesGeo.dispose();
      netLinesMat.dispose();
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
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Vancel cinematic introduction"
      className="relative h-[100svh] w-full bg-black text-white overflow-hidden select-none font-mono"
    >
      {/* Subtle CRT scanlines */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
        }}
        className="pointer-events-none absolute inset-0 z-30 opacity-60"
      />

      {/* Background Telemetry Layer: Bar Charts, Line Graphs & Neural Topology */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden opacity-55"
      >
        <div className="absolute inset-0 bg-arch-grid opacity-25" />

        {/* Bottom-left: Live Bar Chart */}
        <div className="hidden sm:block absolute bottom-7 left-6 md:left-14 w-[280px] border border-white/15 bg-black/65 p-3">
          <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-slate-400 mb-2">
            <span>INFERENCE THROUGHPUT</span>
            <span className="text-cobalt-soft">LOCAL</span>
          </div>
          <div className="h-14 flex items-end gap-1">
            {BAR_SERIES.map((val, idx) => (
              <div
                key={idx}
                style={{
                  height: `${val}%`,
                  animationDelay: `${idx * 90}ms`,
                }}
                className="flex-1 bg-gradient-to-t from-cobalt/80 to-cobalt-soft/90 animate-pulse"
              />
            ))}
          </div>
        </div>

        {/* Top-right: Line / Area Convergence Graph */}
        <div className="hidden md:block absolute top-6 right-6 md:right-14 w-[260px] border border-white/15 bg-black/65 p-3">
          <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-slate-400 mb-1.5">
            <span>BOUNDARY TELEMETRY</span>
            <span className="text-emerald-verified">0 EGRESS</span>
          </div>
          <svg viewBox="0 0 240 64" className="w-full h-12" fill="none">
            <line x1="0" y1="16" x2="240" y2="16" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 3" />
            <line x1="0" y1="36" x2="240" y2="36" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 3" />
            <line x1="0" y1="54" x2="240" y2="54" stroke="rgba(255,255,255,0.12)" />
            <path
              d="M0 52 L28 46 L52 48 L78 34 L106 38 L134 22 L162 26 L190 14 L216 18 L240 10 L240 64 L0 64 Z"
              fill="rgba(37,99,235,0.16)"
            />
            <path
              d="M0 52 L28 46 L52 48 L78 34 L106 38 L134 22 L162 26 L190 14 L216 18 L240 10"
              stroke="#60A5FA"
              strokeWidth="1.5"
            />
            <path
              d="M0 56 L36 54 L72 48 L110 50 L148 42 L188 44 L240 38"
              stroke="rgba(244,114,182,0.55)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          </svg>
        </div>

        {/* Top-left: Mini Neural Topology Graph */}
        <div className="hidden lg:block absolute top-6 left-6 md:left-14 w-[220px] border border-white/15 bg-black/65 p-3">
          <div className="text-[9px] tracking-[0.2em] text-slate-400 mb-1.5">
            NEURAL TOPOLOGY // 01
          </div>
          <svg viewBox="0 0 200 54" className="w-full h-11" fill="none">
            <line x1="20" y1="14" x2="80" y2="27" stroke="rgba(96,165,250,0.45)" strokeWidth="1" />
            <line x1="20" y1="40" x2="80" y2="27" stroke="rgba(96,165,250,0.45)" strokeWidth="1" />
            <line x1="80" y1="27" x2="140" y2="14" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            <line x1="80" y1="27" x2="140" y2="40" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            <line x1="140" y1="14" x2="184" y2="27" stroke="rgba(96,165,250,0.65)" strokeWidth="1" />
            <line x1="140" y1="40" x2="184" y2="27" stroke="rgba(96,165,250,0.65)" strokeWidth="1" />
            {[
              [20, 14],
              [20, 40],
              [80, 27],
              [140, 14],
              [140, 40],
              [184, 27],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.2" fill={i % 2 === 0 ? '#60A5FA' : '#F8FAFC'} />
            ))}
          </svg>
        </div>
      </div>

      {/* Beat 2 Scrolling Code Matrix Backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 text-[10px] leading-5 text-slate-400/35 transition-opacity duration-500 ${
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

      {/* Beat 2 Kinetic Oversized Typography */}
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

      {/* Three.js 3D Spectral Figure + Background Neural Web Canvas */}
      <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-20" />

      {/* Beat 1: Left Diagnostic / Preflight HUD + Right Frame Border */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 max-w-site mx-auto px-6 md:px-14 flex items-center justify-between transition-opacity duration-500 ${
          phase === 1 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="max-w-md space-y-6">
          <div className="border border-white/25 bg-black/80 p-4 md:p-5 space-y-2.5 text-[11px] tracking-[0.14em]">
            {preflightStep === 0 ? (
              METER_ROWS.map((row, idx) => {
                const filled =
                  meterStep >= 2
                    ? row.level
                    : meterStep === 1
                      ? Math.floor(row.level * 0.55)
                      : 4 + idx;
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

        <div className="hidden md:block relative w-[360px] lg:w-[420px] h-[440px] border border-white/30">
          <span className="absolute -top-3 left-3 bg-white text-black px-2 py-0.5 text-[10px] tracking-widest">
            CORE 1.0
          </span>
        </div>
      </div>

      {/* Beat 3: Film Divider Lines + VANCEL Identity Reveal */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-500 ${
          phase === 3 ? 'opacity-100' : 'opacity-0'
        }`}
      >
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

      {/* Scroll prompt at initial entry */}
      <div
        ref={scrollCueRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 right-6 md:right-14 z-30 flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-slate-300"
      >
        <span>SCROLL TO ENTER</span>
        <ChevronDown className="w-4 h-4 animate-bounce text-cobalt-soft" />
      </div>

      {/* Light-Platinum Bridge Layer for seamless transition into Hero (#F4F7FB) */}
      <div
        ref={lightBridgeRef}
        aria-hidden="true"
        className="pointer-events-none opacity-0 absolute inset-0 z-[35] bg-[linear-gradient(180deg,#F4F7FB_0%,#E8EEF6_100%)]"
      />
    </section>
  );
}
