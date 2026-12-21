import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

const FLOATING_CARDS = [
  {
    id: 'card-boundary',
    label: 'DATA BOUNDARY',
    value: '0.0% EGRESS',
    tag: 'SEALED',
    posClass: 'top-[15%] right-[10%]',
    startAt: 0.04,
    endAt: 0.34,
    fromX: 140,
    toX: -220,
    rotY: -16,
  },
  {
    id: 'card-pipeline',
    label: 'DATA ENGINEERING',
    value: 'DEDUP // LABELLED',
    tag: 'WAREHOUSE',
    posClass: 'bottom-[18%] right-[14%]',
    startAt: 0.22,
    endAt: 0.54,
    fromX: 180,
    toX: -190,
    rotY: 14,
  },
  {
    id: 'card-inference',
    label: 'PRIVATE INFERENCE',
    value: 'ON-PREM HOST',
    tag: 'ZERO METER',
    posClass: 'top-[20%] left-[48%]',
    startAt: 0.46,
    endAt: 0.78,
    fromX: -160,
    toX: 210,
    rotY: -14,
  },
  {
    id: 'card-safety',
    label: 'AI SAFETY',
    value: 'CAUSAL AUDIT',
    tag: 'VERIFIED',
    posClass: 'bottom-[20%] right-[12%]',
    startAt: 0.68,
    endAt: 0.94,
    fromX: 150,
    toX: -160,
    rotY: 12,
  },
] as const;

interface ChromiumHumanRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  head: THREE.Group;
  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  hipL: THREE.Group;
  kneeL: THREE.Group;
  ankleL: THREE.Group;
  hipR: THREE.Group;
  kneeR: THREE.Group;
  ankleR: THREE.Group;
  geos: THREE.BufferGeometry[];
  mats: THREE.Material[];
}

function createChromiumHuman(): ChromiumHumanRig {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  // Liquid-chrome human skin material (Silver Surfer studio mirror finish, zero neon glow)
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 1.0,
    roughness: 0.11,
    clearcoat: 0.75,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.78,
  });
  mats.push(chromeMat);

  const buildSculptedPart = (
    profile: [number, number][],
    radialSegs = 32,
    scale: [number, number, number] = [1, 1, 1]
  ) => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = trackGeo(new THREE.LatheGeometry(pts, radialSegs));
    geo.scale(scale[0], scale[1], scale[2]);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, chromeMat);
  };

  const makeSmoothJoint = (rx: number, ry: number, rz: number) => {
    const geo = trackGeo(new THREE.SphereGeometry(1, 24, 18));
    geo.scale(rx, ry, rz);
    return new THREE.Mesh(geo, chromeMat);
  };

  const root = new THREE.Group();

  // Pelvis / hip girdle
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.98, 0);
  root.add(pelvis);

  pelvis.add(
    buildSculptedPart(
      [
        [0.065, -0.11],
        [0.145, -0.05],
        [0.165, 0.03],
        [0.142, 0.11],
      ],
      32,
      [1.14, 1, 0.78]
    )
  );

  // Sculpted glutes for realistic posterior silhouette
  [-1, 1].forEach((side) => {
    const glute = makeSmoothJoint(0.082, 0.095, 0.082);
    glute.position.set(side * 0.078, -0.02, -0.065);
    pelvis.add(glute);
  });

  // Lower spine / athletic tapered abs
  const spine = new THREE.Group();
  spine.position.set(0, 0.09, 0);
  pelvis.add(spine);

  spine.add(
    buildSculptedPart(
      [
        [0.14, 0],
        [0.136, 0.09],
        [0.152, 0.18],
        [0.168, 0.24],
      ],
      32,
      [1.12, 1, 0.76]
    )
  );

  // Sculpted upper torso: ribcage + pectoral plates + trapezius
  const chest = new THREE.Group();
  chest.position.set(0, 0.23, 0);
  spine.add(chest);

  chest.add(
    buildSculptedPart(
      [
        [0.165, 0],
        [0.205, 0.12],
        [0.232, 0.25],
        [0.222, 0.35],
        [0.135, 0.42],
        [0.068, 0.45],
      ],
      36,
      [1.24, 1, 0.74]
    )
  );

  // Pectoral muscle volume
  [-1, 1].forEach((side) => {
    const pec = makeSmoothJoint(0.112, 0.082, 0.065);
    pec.position.set(side * 0.105, 0.29, 0.11);
    pec.rotation.z = side * -0.14;
    pec.rotation.y = side * 0.18;
    chest.add(pec);
  });

  // Neck & sculpted human head (cranium + jawline + brow + nose bridge)
  const head = new THREE.Group();
  head.position.set(0, 0.44, 0.01);
  chest.add(head);

  head.add(
    buildSculptedPart(
      [
        [0.068, -0.01],
        [0.056, 0.05],
        [0.052, 0.11],
      ],
      24,
      [1.0, 1, 0.94]
    )
  );

  const cranium = buildSculptedPart(
    [
      [0.025, 0.085],
      [0.068, 0.12],
      [0.102, 0.18],
      [0.112, 0.245],
      [0.098, 0.295],
      [0.052, 0.328],
      [0.0, 0.338],
    ],
    32,
    [0.86, 1, 1.06]
  );
  cranium.position.set(0, 0, 0.014);
  head.add(cranium);

  // Subtle sculpted chin / jaw & nose bridge for unmistakable human profile
  const jaw = makeSmoothJoint(0.052, 0.055, 0.062);
  jaw.position.set(0, 0.135, 0.048);
  head.add(jaw);

  const nose = makeSmoothJoint(0.016, 0.032, 0.026);
  nose.position.set(0, 0.19, 0.115);
  nose.rotation.x = -0.22;
  head.add(nose);

  // Arms (deltoid cap -> bicep/tricep -> elbow -> forearm -> sculpted hand)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.268, 0.365, -0.005);
    chest.add(shoulder);

    const deltoid = makeSmoothJoint(0.078, 0.088, 0.076);
    deltoid.position.set(0, -0.02, 0);
    shoulder.add(deltoid);

    shoulder.add(
      buildSculptedPart(
        [
          [0.046, -0.31],
          [0.056, -0.21],
          [0.068, -0.11],
          [0.068, -0.02],
          [0.048, 0.02],
        ],
        24,
        [1.02, 1, 0.94]
      )
    );

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.31, 0);
    shoulder.add(elbow);
    elbow.add(makeSmoothJoint(0.048, 0.052, 0.048));

    elbow.add(
      buildSculptedPart(
        [
          [0.032, -0.27],
          [0.04, -0.17],
          [0.054, -0.07],
          [0.046, 0],
        ],
        24,
        [0.98, 1, 0.9]
      )
    );

    const hand = buildSculptedPart(
      [
        [0.012, -0.415],
        [0.034, -0.36],
        [0.038, -0.3],
        [0.03, -0.27],
      ],
      18,
      [0.54, 1, 1.12]
    );
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Legs (hip -> sculpted quad/hamstring -> knee -> gastrocnemius calf -> ankle -> sculpted foot)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.118, -0.045, 0);
    pelvis.add(hip);
    hip.add(makeSmoothJoint(0.088, 0.095, 0.088));

    hip.add(
      buildSculptedPart(
        [
          [0.064, -0.44],
          [0.078, -0.31],
          [0.102, -0.16],
          [0.112, -0.04],
          [0.084, 0.02],
        ],
        28,
        [0.96, 1, 1.06]
      )
    );

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);
    knee.add(makeSmoothJoint(0.062, 0.068, 0.064));

    knee.add(
      buildSculptedPart(
        [
          [0.04, -0.43],
          [0.046, -0.31],
          [0.074, -0.15],
          [0.07, -0.05],
          [0.058, 0],
        ],
        28,
        [0.94, 1, 1.06]
      )
    );

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.43, 0);
    knee.add(ankle);
    ankle.add(makeSmoothJoint(0.042, 0.044, 0.044));

    const foot = buildSculptedPart(
      [
        [0.016, 0],
        [0.046, 0.06],
        [0.05, 0.14],
        [0.042, 0.21],
        [0.018, 0.255],
      ],
      20,
      [1.06, 1, 0.66]
    );
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.045, -0.04);
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  return {
    root,
    pelvis,
    spine,
    chest,
    head,
    shoulderL: armL.shoulder,
    elbowL: armL.elbow,
    shoulderR: armR.shoulder,
    elbowR: armR.elbow,
    hipL: legL.hip,
    kneeL: legL.knee,
    ankleL: legL.ankle,
    hipR: legR.hip,
    kneeR: legR.knee,
    ankleR: legR.ankle,
    geos,
    mats,
  };
}

function updateHumanPose(rig: ChromiumHumanRig, phase: number) {
  rig.pelvis.position.y = 0.96 + Math.abs(Math.sin(phase)) * 0.095;
  rig.pelvis.rotation.x = 0.14;
  rig.pelvis.rotation.y = Math.sin(phase) * 0.12;
  rig.pelvis.rotation.z = Math.cos(phase) * 0.035;

  rig.spine.rotation.x = 0.09;
  rig.chest.rotation.y = -Math.sin(phase) * 0.19;
  rig.head.rotation.x = -0.14;
  rig.head.rotation.y = Math.sin(phase) * 0.05;

  const setLeg = (
    hip: THREE.Group,
    knee: THREE.Group,
    ankle: THREE.Group,
    p: number
  ) => {
    const swing = Math.sin(p);
    const recover = Math.cos(p);
    hip.rotation.x = -swing * 0.88 - 0.12;
    const kneeFlex = recover > 0 ? 0.18 + recover * 1.32 : 0.18 + Math.max(0, -swing) * 0.4;
    knee.rotation.x = kneeFlex;
    ankle.rotation.x = -0.12 + swing * 0.28;
  };

  const setArm = (shoulder: THREE.Group, elbow: THREE.Group, p: number) => {
    const swing = Math.sin(p);
    shoulder.rotation.x = -swing * 0.78 + 0.08;
    shoulder.rotation.z = shoulder === rig.shoulderL ? -0.09 : 0.09;
    elbow.rotation.x = -1.22 - Math.cos(p) * 0.34;
  };

  setLeg(rig.hipL, rig.kneeL, rig.ankleL, phase);
  setLeg(rig.hipR, rig.kneeR, rig.ankleR, phase + Math.PI);
  setArm(rig.shoulderL, rig.elbowL, phase + Math.PI);
  setArm(rig.shoulderR, rig.elbowR, phase);
}

export function AwakeningIntro() {
  const reducedMotion = useReducedMotion();
  const [activeBeat, setActiveBeat] = useState(0);
  const [inMarqueeScene, setInMarqueeScene] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardsHostRef = useRef<HTMLDivElement>(null);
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

    // 2. Single Sculpted Liquid-Chromium Humanoid (Scroll-Driven Natural Running Motion)
    const runnerPrimary = createChromiumHuman();
    runnerPrimary.root.scale.setScalar(1.42);
    scene.add(runnerPrimary.root);

    const runnerGeos = runnerPrimary.geos;
    const runnerMats = runnerPrimary.mats;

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
      new THREE.Vector3(1.15, -1.15, 0.0),
      new THREE.Vector3(-4.2, 1.1, -10.5),
      new THREE.Vector3(4.6, -1.4, -21.5),
      new THREE.Vector3(-0.5, 0.5, -32.0),
      new THREE.Vector3(-0.5, 0.9, -34.0),
    ]);

    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, -0.45, 5.1),
      new THREE.Vector3(-2.6, 2.8, -5.6),
      new THREE.Vector3(2.8, -2.2, -16.4),
      new THREE.Vector3(1.4, 1.5, -26.8),
      new THREE.Vector3(-0.5, 0.9, -32.6),
    ]);

    const mocoState = {
      flight: 0,
      morph: 0,
      roll: -0.06,
      fov: 46,
      rgbShift: 0.0014,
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
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=460%',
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
            setScrollRatio(p);
            setActiveBeat(p < 0.20 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : 3);
            setInMarqueeScene(p >= 0.76 && p < 0.93);
            if (p > 0.93) emitNavHidden(false);
            else if (self.isActive) emitNavHidden(true);
          },
        },
      });

      if (progressBarRef.current) {
        tl.fromTo(progressBarRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
      }

      // First-Person MoCo Camera Flight + Final Left-to-Right Marquee Sprint
      tl.to(
        mocoState,
        {
          flight: 0.30,
          morph: 1,
          roll: 0.14,
          fov: 52,
          duration: 0.22,
          ease: 'power2.inOut',
        },
        0.14
      )
        .to(
          mocoState,
          {
            flight: 0.62,
            morph: 2,
            roll: -0.14,
            fov: 48,
            duration: 0.22,
            ease: 'power2.inOut',
          },
          0.36
        )
        .to(
          mocoState,
          {
            flight: 0.86,
            morph: 3,
            roll: 0.04,
            fov: 46,
            duration: 0.18,
            ease: 'power2.inOut',
          },
          0.58
        )
        .to(
          mocoState,
          {
            marqueeSprint: 1,
            roll: 0,
            fov: 45,
            duration: 0.16,
            ease: 'none',
          },
          0.76
        )
        .to(
          mocoState,
          {
            flight: 1.0,
            roll: 0,
            fov: 64,
            duration: 0.08,
            ease: 'power2.in',
          },
          0.92
        );

      if (cardsHostRef.current) {
        const cards = cardsHostRef.current.querySelectorAll<HTMLElement>('.autopilot-float-card');
        cards.forEach((card, idx) => {
          const spec = FLOATING_CARDS[idx];
          if (!spec) return;
          const dur = spec.endAt - spec.startAt;
          tl.fromTo(
            card,
            {
              x: spec.fromX * 0.45,
              y: 12,
              opacity: 0,
              clipPath: 'inset(0 100% 0 0)',
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              clipPath: 'inset(0 0% 0 0)',
              duration: dur * 0.35,
              ease: 'power3.out',
            },
            spec.startAt
          ).to(
            card,
            {
              x: spec.toX * 0.35,
              opacity: 0,
              clipPath: 'inset(0 0 0 100%)',
              duration: dur * 0.28,
              ease: 'power3.in',
            },
            spec.startAt + dur * 0.72
          );
        });
      }

      // Multi-depth parallax code matrices panning at distinct speeds
      if (codeLayerNearRef.current) {
        tl.fromTo(codeLayerNearRef.current, { y: 0 }, { y: -140, duration: 1, ease: 'none' }, 0);
      }
      if (codeLayerFarRef.current) {
        tl.fromTo(codeLayerFarRef.current, { y: 0 }, { y: -48, duration: 1, ease: 'none' }, 0);
      }

      if (halftoneSweepRef.current) {
        [0.20, 0.48, 0.74].forEach((at) => {
          tl.fromTo(
            halftoneSweepRef.current,
            { opacity: 0, scale: 0.96 },
            { opacity: 0.55, scale: 1.02, duration: 0.05, ease: 'power1.in' },
            at - 0.03
          ).to(
            halftoneSweepRef.current,
            { opacity: 0, scale: 1.08, duration: 0.07, ease: 'power1.out' },
            at + 0.02
          );
        });
      }

      if (curvePathRef.current) {
        const len = curvePathRef.current.getTotalLength();
        gsap.set(curvePathRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          curvePathRef.current,
          { strokeDashoffset: 0, duration: 0.28, ease: 'power2.inOut' },
          0.62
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
            ease: 'power2.inOut',
          },
          0.92
        );
      }

      if (lightBridgeRef.current) {
        tl.to(
          lightBridgeRef.current,
          { opacity: 1, duration: 0.08, ease: 'power2.inOut' },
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

      // Scroll-driven Liquid-Chrome Human Running Biomechanics (6 full stride cycles across flight)
      const ms = Math.max(0, Math.min(1, mocoState.marqueeSprint));
      const inSprintFinale = ms > 0.001;
      const stridePhase = (u * Math.PI * 12 + ms * Math.PI * 6) + t * 0.0006;

      if (inSprintFinale) {
        // Stack order: Black BG -> Giant Right-to-Left Marquee Text -> Chrome Human Running Left-to-Right
        const sprintBlend = ms < 0.08 ? ms / 0.08 : ms > 0.92 ? (1 - ms) / 0.08 : 1;
        const runnerX = -3.4 + ms * 6.8;
        const runnerY = -0.35;
        const runnerZ = -31.8;

        runnerPrimary.root.position.set(runnerX, runnerY - 1.25, runnerZ);
        runnerPrimary.root.lookAt(runnerX + 1.5, runnerY - 1.25, runnerZ);
        updateHumanPose(runnerPrimary, stridePhase);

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
        runnerPrimary.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
        runnerPrimary.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
        updateHumanPose(runnerPrimary, stridePhase);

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

        {/* Layer 1: Sharp-Edged Technical HUD Data Panels */}
        <div
          ref={cardsHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
        >
          {FLOATING_CARDS.map((card) => (
            <div
              key={card.id}
              className={`autopilot-float-card hidden md:block absolute opacity-0 w-[236px] rounded-none border border-white/25 bg-[#060913]/85 backdrop-blur-md px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.65)] font-mono will-change-transform ${card.posClass}`}
            >
              <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-cobalt-soft" />
              <span className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-cobalt-soft" />
              <div className="flex items-center justify-between text-[9px] tracking-[0.22em] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-emerald-verified" />
                  {card.label}
                </span>
                <span className="text-cobalt-soft">{card.tag}</span>
              </div>
              <div className="mt-2 text-xs font-semibold tracking-[0.14em] text-white">
                {card.value}
              </div>
              <div className="mt-2.5 h-[2px] w-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${Math.min(100, Math.round(28 + scrollRatio * 72))}%` }}
                  className="h-full bg-gradient-to-r from-cobalt-soft to-emerald-verified transition-all duration-150"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Layer 2: Three.js 3D Space + Post-Processing Canvas */}
        <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-10" />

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
