import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';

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

const BENCHMARK_ROWS = [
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

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x05070b, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070b);
    scene.fog = new THREE.FogExp2(0x05070b, 0.045);

    // Studio Environment Map for crisp liquid-chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);

    // Clean Monochrome Studio Lighting (veiled on frame 1, illuminates smoothly on scroll)
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.22);
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 0.25);
    keyLight.position.set(5, 8, 7);
    const rimLight = new THREE.PointLight(0x94a3b8, 0.5, 22);
    scene.add(ambient, keyLight, rimLight);

    // 1. Minimalist Studio Floor Grid (fades in smoothly on scroll)
    const studioGrid = new THREE.GridHelper(68, 48, 0x334155, 0x0f172a);
    studioGrid.position.set(0, -2.5, -16);
    const gridMats = Array.isArray(studioGrid.material) ? studioGrid.material : [studioGrid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0;
    });
    scene.add(studioGrid);

    // 2. Rigged Anatomical Chromium Human (GLTFLoader + Scroll-Scrubbed Skeletal Running)
    const runnerRoot = new THREE.Group();
    scene.add(runnerRoot);

    const runnerGeos: THREE.BufferGeometry[] = [];
    const runnerMats: THREE.Material[] = [];

    const chromeShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe3ee,
      metalness: 1.0,
      roughness: 0.09,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.85,
    });
    const muscleCoreMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.32,
      envMapIntensity: 0.65,
    });
    runnerMats.push(chromeShellMat, muscleCoreMat);

    let mixer: THREE.AnimationMixer | null = null;
    let idleAction: THREE.AnimationAction | null = null;
    let runAction: THREE.AnimationAction | null = null;
    let idleDuration = 1;
    let runDuration = 1;

    const loader = new GLTFLoader();
    loader.load(
      '/models/xbot-chrome.glb',
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const s = 2.75 / maxDim;
        // Broaden torso/shoulders for a masculine athletic male robot silhouette
        model.scale.set(s * 1.12, s, s * 1.06);
        box.setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.set(-center.x, -box.min.y, -center.z);

        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            if (m.geometry) runnerGeos.push(m.geometry);
            const name = m.name.toLowerCase();
            m.material = name.includes('001') || name.includes('surface') ? chromeShellMat : muscleCoreMat;
          } else if ((obj as THREE.Bone).isBone) {
            const bName = obj.name.toLowerCase();
            if (bName.includes('spine2')) {
              obj.scale.set(1.18, 1.02, 1.14);
            } else if (bName.includes('spine1')) {
              obj.scale.set(1.08, 1.0, 1.06);
            } else if (bName.includes('shoulder') || bName.includes('arm')) {
              obj.scale.set(1.08, 1.0, 1.08);
            } else if (bName.includes('hips')) {
              obj.scale.set(0.92, 1.0, 0.94);
            }
          }
        });

        runnerRoot.add(model);

        mixer = new THREE.AnimationMixer(model);
        const idleClip = gltf.animations.find((a) => a.name.toLowerCase() === 'idle');
        const runClip = gltf.animations.find((a) => a.name.toLowerCase() === 'run');
        if (idleClip) {
          idleDuration = idleClip.duration || 1;
          idleAction = mixer.clipAction(idleClip);
          idleAction.play();
        }
        if (runClip) {
          runDuration = runClip.duration || 1;
          runAction = mixer.clipAction(runClip);
          runAction.play();
        }
      },
      undefined,
      () => {}
    );

    // 3. Beat 2 Backdrop Plane: Pure Black BG + Fast Counting-Down White LLM Weight Matrix (behind the humanoid)
    const weightCanvas = document.createElement('canvas');
    weightCanvas.width = 1024;
    weightCanvas.height = 512;
    const weightCtx = weightCanvas.getContext('2d');
    const weightTex = new THREE.CanvasTexture(weightCanvas);
    weightTex.minFilter = THREE.LinearFilter;
    const weightPlaneGeo = new THREE.PlaneGeometry(18, 9);
    const weightPlaneMat = new THREE.MeshBasicMaterial({
      map: weightTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const weightPlane = new THREE.Mesh(weightPlaneGeo, weightPlaneMat);
    scene.add(weightPlane);
    let lastWeightDraw = 0;

    const drawWeightMatrix = (tick: number) => {
      if (!weightCtx) return;
      weightCtx.fillStyle = '#000000';
      weightCtx.fillRect(0, 0, 1024, 512);

      const layerNum = Math.max(1, 64 - (Math.floor(tick * 2.4) % 64));
      weightCtx.font = '600 15px monospace';
      weightCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      weightCtx.fillText(
        `LLM_WEIGHTS // FP16_TENSOR_MATRIX   LAYER_${String(layerNum).padStart(2, '0')} -> 01   PARAMS: 70.6B   ON_PREM`,
        36,
        38
      );

      weightCtx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      weightCtx.beginPath();
      weightCtx.moveTo(36, 52);
      weightCtx.lineTo(988, 52);
      weightCtx.stroke();

      weightCtx.font = '14px monospace';
      const cols = 8;
      const rows = 15;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const seed = (r * 13 + c * 7 + 1) * 0.173;
          const raw = 9.9999 - ((tick * (0.45 + (c % 3) * 0.22) + seed * 10) % 19.9998);
          const formatted = (raw >= 0 ? ' ' : '') + raw.toFixed(4);
          const brightness = 0.35 + ((r + c + Math.floor(tick * 4)) % 5) * 0.14;
          weightCtx.fillStyle = `rgba(255, 255, 255, ${brightness.toFixed(2)})`;
          weightCtx.fillText(formatted, 36 + c * 122, 82 + r * 28);
        }
      }
      weightTex.needsUpdate = true;
    };
    drawWeightMatrix(0);

    // 4. Final Sprint Scene Backdrop: Giant White Right-to-Left Marquee behind Left-to-Right Chrome Human
    const marqueeCanvas = document.createElement('canvas');
    marqueeCanvas.width = 2048;
    marqueeCanvas.height = 512;
    const marqueeCtx = marqueeCanvas.getContext('2d');
    const marqueeTex = new THREE.CanvasTexture(marqueeCanvas);
    marqueeTex.minFilter = THREE.LinearFilter;
    const marqueePlaneGeo = new THREE.PlaneGeometry(24, 6);
    const marqueePlaneMat = new THREE.MeshBasicMaterial({
      map: marqueeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const marqueePlane = new THREE.Mesh(marqueePlaneGeo, marqueePlaneMat);
    marqueePlane.visible = false;
    scene.add(marqueePlane);

    const drawMarqueeBanner = (sprintProgress: number) => {
      if (!marqueeCtx) return;
      marqueeCtx.fillStyle = '#05070B';
      marqueeCtx.fillRect(0, 0, 2048, 512);

      marqueeCtx.font = '800 230px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      marqueeCtx.fillStyle = '#FFFFFF';
      marqueeCtx.textBaseline = 'middle';
      const phrase = 'OWN YOUR INTELLIGENCE   •   PRIVATE AI   •   DAY-ONE SAFETY   ';
      const textWidth = marqueeCtx.measureText(phrase).width;
      // Scroll text right-to-left as sprintProgress advances 0 -> 1
      const offsetX = 1200 - sprintProgress * (textWidth + 400);
      marqueeCtx.fillText(phrase, offsetX, 260);
      marqueeCtx.fillText(phrase, offsetX + textWidth, 260);
      marqueeTex.needsUpdate = true;
    };
    drawMarqueeBanner(0);

    const subjectCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.1, 0.0),
      new THREE.Vector3(-4.2, 1.1, -10.5),
      new THREE.Vector3(4.6, -1.4, -21.5),
      new THREE.Vector3(-0.5, 0.5, -32.0),
      new THREE.Vector3(-0.5, 0.9, -34.0),
    ]);

    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.05, 5.8),
      new THREE.Vector3(-2.6, 2.8, -5.6),
      new THREE.Vector3(2.8, -2.2, -16.4),
      new THREE.Vector3(1.4, 1.5, -26.8),
      new THREE.Vector3(-0.5, 0.9, -32.6),
    ]);

    const mocoState = {
      flight: 0,
      morph: 0,
      roll: 0,
      fov: 56,
      rgbShift: 0.0008,
      marqueeSprint: 0,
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
      // Slow-Motion Scroll-Driven Intro Sequence with Match-Cut Entry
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

      // Match-cut transition: centered landing headline scales toward camera into the centered chrome human
      if (matchCutHeadlineRef.current) {
        tl.to(
          matchCutHeadlineRef.current,
          {
            scale: 1.2,
            letterSpacing: '0.02em',
            opacity: 0,
            duration: 0.11,
            ease: 'power1.inOut',
          },
          0
        );
      }
      if (staticLandingRef.current) {
        tl.to(
          staticLandingRef.current,
          {
            opacity: 0,
            pointerEvents: 'none',
            duration: 0.11,
            ease: 'power1.inOut',
          },
          0.02
        );
      }

      if (progressBarRef.current) {
        tl.fromTo(progressBarRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
      }

      // Smooth Slow-Motion Camera Choreography (steady glides, no harsh speed-ramp snaps)
      tl.to(mocoState, { flight: 0.16, fov: 46, roll: -0.04, duration: 0.14, ease: 'power1.inOut' }, 0)
        .to(mocoState, { flight: 0.34, morph: 1, roll: 0.08, fov: 48, duration: 0.22, ease: 'power1.inOut' }, 0.14)
        .to(mocoState, { flight: 0.60, morph: 2, roll: -0.08, fov: 47, duration: 0.22, ease: 'power1.inOut' }, 0.36)
        .to(mocoState, { flight: 0.84, morph: 3, roll: 0.03, fov: 46, duration: 0.20, ease: 'power1.inOut' }, 0.58)
        .to(mocoState, { marqueeSprint: 1.0, roll: 0, fov: 45, duration: 0.14, ease: 'none' }, 0.78)
        .to(mocoState, { flight: 1.0, fov: 62, duration: 0.08, ease: 'power1.in' }, 0.92);

      // Multi-depth parallax code matrices panning slowly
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
        tl.to(
          curvePathRef.current,
          { strokeDashoffset: 0, duration: 0.18, ease: 'power1.inOut' },
          0.60
        );
      }

      if (frameRef.current) {
        tl.to(
          frameRef.current,
          {
            borderBottomLeftRadius: '36px',
            borderBottomRightRadius: '36px',
            scale: 0.96,
            yPercent: -6,
            duration: 0.08,
            ease: 'power1.inOut',
          },
          0.92
        );
      }

      if (lightBridgeRef.current) {
        tl.to(
          lightBridgeRef.current,
          { opacity: 1, duration: 0.08, ease: 'power1.inOut' },
          0.92
        );
      }
    }, sectionRef);

    const subjPos = new THREE.Vector3();
    const subjAhead = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    const viewDir = new THREE.Vector3();

    let inView = true;
    let raf = 0;

    const renderLoop = (t: number) => {
      if (!inView) {
        raf = 0;
        return;
      }

      pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.06;
      pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.06;

      const u = Math.max(0, Math.min(1, mocoState.flight));
      subjectCurve.getPointAt(u, subjPos);
      subjectCurve.getPointAt(Math.min(1, u + 0.025), subjAhead);
      cameraCurve.getPointAt(u, camPos);

      // Seamless wake-up from shadow on scroll (frame 1 stays calm & veiled)
      const wake = Math.min(1, u / 0.14);
      keyLight.intensity = 0.25 + wake * 1.65;
      rimLight.intensity = 0.5 + wake * 4.5;
      ambient.intensity = 0.22 + wake * 0.32;
      gridMats.forEach((m) => {
        m.opacity = wake * 0.11;
      });

      // Scroll-scrubbed Skeletal Running Biomechanics (cross-blending idle -> run smoothly)
      const ms = Math.max(0, Math.min(1, mocoState.marqueeSprint));
      const inSprintFinale = ms > 0.001;
      const runBlend = Math.min(1, u / 0.12);

      if (mixer) {
        if (idleAction) {
          idleAction.setEffectiveWeight(1 - runBlend);
          idleAction.time = (t * 0.0004) % idleDuration;
        }
        if (runAction) {
          runAction.setEffectiveWeight(runBlend);
          const cycle = (u * 7.5 + ms * 3.2) % 1;
          runAction.time = (cycle < 0 ? cycle + 1 : cycle) * runDuration;
        }
        mixer.update(0);
      }

      if (inSprintFinale) {
        // Stack order: Black BG -> Giant Right-to-Left Marquee Text -> Chrome Human Running Left-to-Right
        const sprintBlend = ms < 0.08 ? ms / 0.08 : ms > 0.92 ? (1 - ms) / 0.08 : 1;
        const runnerX = -3.4 + ms * 6.8;
        const runnerY = -0.35;
        const runnerZ = -31.8;

        runnerRoot.position.set(runnerX, runnerY - 1.25, runnerZ);
        runnerRoot.lookAt(runnerX + 1.5, runnerY - 1.25, runnerZ);

        rimLight.position.set(runnerX - 2, runnerY + 2.2, runnerZ + 3.2);
        camera.position.set(runnerX * 0.18 + pointer.smoothX * 0.3, runnerY + 0.15 - pointer.smoothY * 0.2, runnerZ + 5.4);
        if (Math.abs(camera.fov - mocoState.fov) > 0.05) {
          camera.fov = mocoState.fov;
          camera.updateProjectionMatrix();
        }
        camera.lookAt(runnerX * 0.18, runnerY + 0.15, runnerZ);

        marqueePlane.visible = true;
        marqueePlaneMat.opacity = sprintBlend;
        marqueePlane.position.set(runnerX * 0.18, runnerY + 0.1, runnerZ - 2.8);
        marqueePlane.lookAt(camera.position);
        drawMarqueeBanner(ms);
        weightPlane.visible = false;
      } else {
        marqueePlane.visible = false;
        runnerRoot.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
        runnerRoot.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);

        rimLight.position.set(subjPos.x - 3, subjPos.y + 2, subjPos.z + 3);

        camera.position.set(
          camPos.x + pointer.smoothX * 0.45,
          camPos.y - pointer.smoothY * 0.35,
          camPos.z
        );
        if (Math.abs(camera.fov - mocoState.fov) > 0.05) {
          camera.fov = mocoState.fov;
          camera.updateProjectionMatrix();
        }
        lookTarget.set(subjPos.x - 0.35, subjPos.y + 0.15, subjPos.z);
        camera.lookAt(lookTarget);
        camera.rotateZ(mocoState.roll);

        // Beat 2 (Private AI): Position pure-black + fast-counting white LLM weight matrix behind the humanoid
        const matrixBlend =
          u < 0.34 || u > 0.80
            ? 0
            : u < 0.44
              ? (u - 0.34) / 0.10
              : u > 0.70
                ? (0.80 - u) / 0.10
                : 1;
        weightPlaneMat.opacity = matrixBlend * 0.94;
        weightPlane.visible = matrixBlend > 0.01;
        if (weightPlane.visible) {
          viewDir.subVectors(subjPos, camera.position).normalize();
          weightPlane.position.copy(subjPos).addScaledVector(viewDir, 5.2);
          weightPlane.lookAt(camera.position);
          if (t - lastWeightDraw > 55) {
            lastWeightDraw = t;
            drawWeightMatrix(t * 0.008 + u * 48);
          }
        }
      }

      renderer.render(scene, camera);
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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(raf);
      ctx.revert();
      studioGrid.geometry.dispose();
      gridMats.forEach((m) => m.dispose());
      mixer?.stopAllAction();
      runnerGeos.forEach((g) => g.dispose());
      runnerMats.forEach((m) => m.dispose());
      weightPlaneGeo.dispose();
      weightPlaneMat.dispose();
      weightTex.dispose();
      marqueePlaneGeo.dispose();
      marqueePlaneMat.dispose();
      marqueeTex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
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

        {/* Multi-Depth Parallax Code & Telemetry Matrices (hidden on frame 1, offset right so headlines stay crystal clear) */}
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

        {/* Beat 3 Background: Model Evaluation Horizontal Bar Chart (muted behind foreground typography) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[13] flex items-center justify-center px-6 md:px-14 transition-opacity duration-700 ${
            activeBeat === 3 && !inMarqueeScene ? 'opacity-45' : 'opacity-0'
          }`}
        >
          <div className="w-full max-w-[1080px] border border-white/10 bg-[#070A12]/70 px-5 py-4 font-mono text-[11px] text-slate-300">
            <div className="grid grid-cols-12 gap-3 border-b border-white/10 pb-2 text-[10px] tracking-[0.18em] text-slate-500">
              <span className="col-span-1">#</span>
              <span className="col-span-4">MODEL</span>
              <span className="col-span-2 text-right">VOTES</span>
              <span className="col-span-5">SCORE</span>
            </div>
            <div className="divide-y divide-white/10">
              {BENCHMARK_ROWS.map((row, idx) => (
                <div key={row.model} className="grid grid-cols-12 gap-3 items-center py-2.5">
                  <span className="col-span-1 inline-flex h-5 w-5 items-center justify-center bg-white/10 text-[10px] text-slate-200">
                    {row.rank}
                  </span>
                  <span className="col-span-4 truncate text-slate-200">{row.model}</span>
                  <span className="col-span-2 text-right text-slate-400">{row.votes}</span>
                  <div className="col-span-5 space-y-1">
                    <div className="flex items-baseline gap-2 text-[10px]">
                      <span className="font-semibold text-white">{row.score}</span>
                      <span className="text-slate-500">{row.delta}</span>
                    </div>
                    <div className="h-2.5 w-full bg-white/[0.04] overflow-hidden">
                      <div
                        style={{
                          width: `${row.pct}%`,
                          transitionDelay: `${idx * 65}ms`,
                        }}
                        className={`h-full ${row.barColor} origin-left transition-transform duration-700 ease-out ${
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
              'radial-gradient(rgba(139,92,246,0.45) 1.5px, transparent 1.5px), radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            backgroundPosition: '0 0, 9px 9px',
          }}
          className="pointer-events-none opacity-0 absolute inset-0 z-[18]"
        />

        {/* Layer 2: Three.js 3D Space + Post-Processing Canvas */}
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
                      style={{ transitionDelay: isActive ? '0ms' : '0ms' }}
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
              <stop offset="0%" stopColor="rgba(139,92,246,0.2)" />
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
