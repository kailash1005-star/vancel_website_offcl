import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RGBShiftShader } from 'three/examples/jsm/shaders/RGBShiftShader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const PARTICLE_COUNT = 2200;
const STAR_COUNT = 2600;

const METER_ROWS = [
  { label: 'PRIVATE AI', level: 20 },
  { label: 'DATA ENGINEERING', level: 18 },
  { label: 'AI SAFETY', level: 20 },
  { label: 'ORCHESTRATION', level: 17 },
  { label: 'GOVERNANCE', level: 20 },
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

function createGlowSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, 'rgba(167,139,250,0.85)');
    grad.addColorStop(0.7, 'rgba(37,99,235,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

function createNebulaTexture(inner: string, mid: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

function buildMorphShapes(count: number) {
  const core = new Float32Array(count * 3);
  const layers = new Float32Array(count * 3);
  const monolith = new Float32Array(count * 3);
  const prism = new Float32Array(count * 3);

  const golden = Math.PI * (3 - Math.sqrt(5));
  const lobes = [
    [-0.92, 0.78, 0.0],
    [0.92, 0.78, 0.0],
    [0.0, -0.88, 0.0],
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const t = i / count;

    if (i < count * 0.58) {
      const lobe = lobes[i % 3];
      const u = (i * 0.6180339887) % 1;
      const v = ((i * 0.3819660113) % 1) * 2 - 1;
      const theta = u * Math.PI * 2;
      const r = 0.52 * Math.cbrt(((i * 17) % 100) / 100);
      const sq = Math.sqrt(Math.max(0, 1 - v * v));
      core[i3] = lobe[0] + r * sq * Math.cos(theta);
      core[i3 + 1] = lobe[1] + r * v;
      core[i3 + 2] = lobe[2] + r * sq * Math.sin(theta);
    } else if (i < count * 0.78) {
      const lobe = lobes[i % 3];
      const s = ((i * 13) % 100) / 100;
      const jitter = 0.14 * Math.sin(i * 1.7);
      core[i3] = lobe[0] * s + jitter * 0.4;
      core[i3 + 1] = lobe[1] * s + Math.cos(i * 2.3) * 0.08;
      core[i3 + 2] = Math.sin(i * 3.1) * 0.12;
    } else {
      const idx = i - Math.floor(count * 0.78);
      const total = count - Math.floor(count * 0.78);
      const y = 1 - (idx / Math.max(1, total - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const th = golden * idx;
      core[i3] = Math.cos(th) * rad * 2.15;
      core[i3 + 1] = y * 2.15;
      core[i3 + 2] = Math.sin(th) * rad * 2.15;
    }

    if (i < count * 0.82) {
      const planeIdx = i % 5;
      const py = (planeIdx - 2) * 0.56;
      const cols = 19;
      const cell = Math.floor(i / 5);
      const gx = ((cell % cols) / (cols - 1) - 0.5) * 3.6;
      const gz = ((Math.floor(cell / cols) % 19) / 18 - 0.5) * 2.6;
      layers[i3] = gx;
      layers[i3 + 1] = py;
      layers[i3 + 2] = gz;
    } else {
      const col = i % 4;
      const cx = (col - 1.5) * 0.9;
      const cz = (col % 2 === 0 ? 1 : -1) * 0.55;
      layers[i3] = cx + Math.sin(i) * 0.06;
      layers[i3 + 1] = (((i * 29) % 100) / 100 - 0.5) * 2.9;
      layers[i3 + 2] = cz + Math.cos(i) * 0.06;
    }

    if (i < count * 0.72) {
      const face = i % 6;
      const u = (((i * 37) % 211) / 211 - 0.5) * 2;
      const v = (((i * 73) % 199) / 199 - 0.5) * 2;
      const w = 0.82;
      const h = 1.58;
      const d = 0.82;
      if (face === 0) {
        monolith[i3] = u * w;
        monolith[i3 + 1] = v * h;
        monolith[i3 + 2] = d;
      } else if (face === 1) {
        monolith[i3] = u * w;
        monolith[i3 + 1] = v * h;
        monolith[i3 + 2] = -d;
      } else if (face === 2) {
        monolith[i3] = w;
        monolith[i3 + 1] = v * h;
        monolith[i3 + 2] = u * d;
      } else if (face === 3) {
        monolith[i3] = -w;
        monolith[i3 + 1] = v * h;
        monolith[i3 + 2] = u * d;
      } else if (face === 4) {
        monolith[i3] = u * w;
        monolith[i3 + 1] = h;
        monolith[i3 + 2] = v * d;
      } else {
        monolith[i3] = u * w;
        monolith[i3 + 1] = -h;
        monolith[i3 + 2] = v * d;
      }
    } else {
      const ringIdx = i % 2;
      const ang = t * Math.PI * 16;
      const rad = ringIdx === 0 ? 1.85 : 2.2;
      monolith[i3] = Math.cos(ang) * rad;
      monolith[i3 + 1] = Math.sin(ang) * (ringIdx === 0 ? 0.48 : -0.65);
      monolith[i3 + 2] = Math.sin(ang) * rad;
    }

    if (i < count * 0.72) {
      const edge = i % 3;
      const a0 = (edge / 3) * Math.PI * 2 - Math.PI / 6;
      const a1 = (((edge + 1) % 3) / 3) * Math.PI * 2 - Math.PI / 6;
      const s = ((i * 41) % 100) / 100;
      const z = (((i * 67) % 100) / 100 - 0.5) * 2.1;
      const rad = 1.45;
      prism[i3] = (Math.cos(a0) * (1 - s) + Math.cos(a1) * s) * rad;
      prism[i3 + 1] = (Math.sin(a0) * (1 - s) + Math.sin(a1) * s) * rad;
      prism[i3 + 2] = z;
    } else {
      const beam = i % 3;
      const s = ((i * 19) % 100) / 100;
      prism[i3] = -2.4 + s * 4.8;
      prism[i3 + 1] = (s > 0.48 ? (s - 0.48) * (beam - 1) * 1.6 : 0) + Math.sin(i) * 0.03;
      prism[i3 + 2] = (beam - 1) * 0.35 * s;
    }
  }

  return [core, layers, monolith, prism];
}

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
    color: 0xdbe3ee,
    metalness: 1.0,
    roughness: 0.085,
    clearcoat: 0.9,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.45,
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
  const [meterStep, setMeterStep] = useState(0);
  const [preflightStep, setPreflightStep] = useState(0);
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
    renderer.setClearColor(0x000000, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020306);
    scene.fog = new THREE.FogExp2(0x020306, 0.038);

    // Studio Environment Map for crisp liquid-chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);

    // Three.js Post-Processing Pipeline: minimal bloom so chrome reflects cleanly without neon washout
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.18, 0.3, 0.85);
    const rgbShiftPass = new ShaderPass(RGBShiftShader);
    rgbShiftPass.uniforms['amount'].value = 0.0006;
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(rgbShiftPass);
    composer.addPass(outputPass);

    // Crisp Studio Key + Cool Steel Rim Lighting (minimal glow)
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.55);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 8, 7);
    const rimLight = new THREE.PointLight(0xcbd5e1, 6, 24);
    const fillLight = new THREE.PointLight(0x64748b, 4.5, 22);
    scene.add(ambient, keyLight, rimLight, fillLight);

    const spriteTex = createGlowSprite();

    // 1. Muted Dark Studio Environment: Subtle Floor Grid + Soft Light Beams + Minimal Dust Motes
    const studioGrid = new THREE.GridHelper(68, 48, 0x334155, 0x0f172a);
    studioGrid.position.set(0, -2.5, -16);
    const gridMats = Array.isArray(studioGrid.material) ? studioGrid.material : [studioGrid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.14;
    });
    scene.add(studioGrid);

    const beamSpecs = [
      { pos: [-2.5, 4.5, -4], rotZ: -0.28, color: 0x94a3b8, opacity: 0.025 },
      { pos: [3.2, 5.0, -14], rotZ: 0.24, color: 0x64748b, opacity: 0.022 },
      { pos: [-1.5, 4.8, -25], rotZ: -0.18, color: 0x94a3b8, opacity: 0.025 },
    ];
    const beamGeos: THREE.BufferGeometry[] = [];
    const beamMats: THREE.Material[] = [];
    beamSpecs.forEach((b) => {
      const bGeo = new THREE.ConeGeometry(3.8, 16, 24, 1, true);
      const bMat = new THREE.MeshBasicMaterial({
        color: b.color,
        transparent: true,
        opacity: b.opacity,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      beamGeos.push(bGeo);
      beamMats.push(bMat);
      const beam = new THREE.Mesh(bGeo, bMat);
      beam.position.set(b.pos[0], b.pos[1], b.pos[2]);
      beam.rotation.z = b.rotZ;
      scene.add(beam);
    });

    const starCoords = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const sWhite = new THREE.Color('#CBD5E1');
    const sBlue = new THREE.Color('#64748B');
    const sViolet = new THREE.Color('#475569');
    for (let i = 0; i < STAR_COUNT; i++) {
      starCoords[i * 3] = (Math.random() - 0.5) * 40;
      starCoords[i * 3 + 1] = (Math.random() - 0.5) * 24;
      starCoords[i * 3 + 2] = 6 - Math.random() * 46;
      const sc = i % 5 === 0 ? sViolet : i % 2 === 0 ? sBlue : sWhite;
      starColors[i * 3] = sc.r;
      starColors[i * 3 + 1] = sc.g;
      starColors[i * 3 + 2] = sc.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.038,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Subtle Muted Nebulae (minimal background glow)
    const nebTexBlue = createNebulaTexture('rgba(51,65,85,0.22)', 'rgba(15,23,42,0.08)');
    const nebTexViolet = createNebulaTexture('rgba(71,85,105,0.20)', 'rgba(15,23,42,0.08)');
    const nebTexEmerald = createNebulaTexture('rgba(30,41,59,0.20)', 'rgba(2,6,23,0.06)');

    const nebulaSpecs = [
      { pos: [-5, 3, -4], scale: 14, tex: nebTexBlue },
      { pos: [6, -2, -10], scale: 16, tex: nebTexViolet },
      { pos: [-7, -3, -15], scale: 15, tex: nebTexBlue },
      { pos: [5, 4, -21], scale: 18, tex: nebTexEmerald },
      { pos: [0, -1, -29], scale: 20, tex: nebTexViolet },
      { pos: [-8, 2, -33], scale: 16, tex: nebTexBlue },
    ];
    const nebulaMats: THREE.SpriteMaterial[] = [];
    nebulaSpecs.forEach((n) => {
      const mat = new THREE.SpriteMaterial({
        map: n.tex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      nebulaMats.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(n.pos[0], n.pos[1], n.pos[2]);
      sprite.scale.set(n.scale, n.scale * 0.72, 1);
      scene.add(sprite);
    });

    // 3. Single Sculpted Liquid-Chromium Humanoid (Scroll-Driven Natural Running Motion)
    const runnerPrimary = createChromiumHuman();
    runnerPrimary.root.scale.setScalar(1.42);
    scene.add(runnerPrimary.root);

    const runnerGeos = runnerPrimary.geos;
    const runnerMats = runnerPrimary.mats;

    // 4. Beat 2 Backdrop Plane: Pure Black BG + Fast Counting-Down White LLM Weight Matrix (behind the humanoid)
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

    // Subtle trailing particle stream around the runner's path
    const shapes = buildMorphShapes(PARTICLE_COUNT);
    const livePositions = new Float32Array(shapes[0]);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const cEmerald = new THREE.Color('#34D399');

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const col =
        i % 11 === 0 ? cEmerald : i % 4 === 0 ? sWhite : i % 2 === 0 ? sViolet : sBlue;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.036,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const morphGroup = new THREE.Group();
    const points = new THREE.Points(particleGeo, particleMat);
    morphGroup.add(points);
    scene.add(morphGroup);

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
          end: '+=360%',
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
            setMeterStep(p < 0.05 ? 0 : p < 0.11 ? 1 : 2);
            setPreflightStep(p < 0.13 ? 0 : p < 0.17 ? 1 : p < 0.21 ? 2 : p < 0.24 ? 3 : 4);
            setActiveBeat(p < 0.24 ? 0 : p < 0.50 ? 1 : p < 0.76 ? 2 : 3);
            if (p > 0.88) emitNavHidden(false);
            else if (self.isActive) emitNavHidden(true);
          },
        },
      });

      if (progressBarRef.current) {
        tl.fromTo(progressBarRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
      }

      // First-Person MoCo Camera Flight + Dynamic Chromatic RGBShift Spikes
      tl.to(
        mocoState,
        {
          flight: 0.29,
          morph: 1,
          roll: 0.16,
          fov: 54,
          rgbShift: 0.0046,
          duration: 0.28,
          ease: 'power2.inOut',
        },
        0.16
      )
        .to(
          mocoState,
          {
            flight: 0.58,
            morph: 2,
            roll: -0.18,
            fov: 50,
            rgbShift: 0.0052,
            duration: 0.28,
            ease: 'power2.inOut',
          },
          0.44
        )
        .to(
          mocoState,
          {
            flight: 0.84,
            morph: 3,
            roll: 0.08,
            fov: 46,
            rgbShift: 0.0024,
            duration: 0.22,
            ease: 'power2.inOut',
          },
          0.70
        )
        .to(
          mocoState,
          {
            flight: 1.0,
            roll: 0,
            fov: 68,
            rgbShift: 0.001,
            duration: 0.14,
            ease: 'power2.in',
          },
          0.86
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
            duration: 0.14,
            ease: 'power2.inOut',
          },
          0.86
        );
      }

      if (lightBridgeRef.current) {
        tl.to(
          lightBridgeRef.current,
          { opacity: 1, duration: 0.13, ease: 'power2.inOut' },
          0.87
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

      const m = Math.max(0, Math.min(3, mocoState.morph));
      const idxA = Math.min(2, Math.floor(m));
      const idxB = idxA + 1;
      const frac = m - idxA;
      const swirl = Math.sin(frac * Math.PI) * 0.5;

      const bufA = shapes[idxA];
      const bufB = shapes[idxB];
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        const bx = bufA[i3] + (bufB[i3] - bufA[i3]) * frac;
        const by = bufA[i3 + 1] + (bufB[i3 + 1] - bufA[i3 + 1]) * frac;
        const bz = bufA[i3 + 2] + (bufB[i3 + 2] - bufA[i3 + 2]) * frac;

        const breath = Math.sin(t * 0.0018 + i * 0.05) * 0.018;
        arr[i3] = bx * Math.cos(swirl) - bz * Math.sin(swirl) + breath;
        arr[i3 + 1] = by + Math.cos(t * 0.0015 + i * 0.03) * 0.014;
        arr[i3 + 2] = bx * Math.sin(swirl) + bz * Math.cos(swirl);
      }
      posAttr.needsUpdate = true;

      const u = Math.max(0, Math.min(1, mocoState.flight));
      subjectCurve.getPointAt(u, subjPos);
      subjectCurve.getPointAt(Math.min(1, u + 0.025), subjAhead);
      cameraCurve.getPointAt(u, camPos);

      // Scroll-driven Liquid-Chrome Human Running Biomechanics (6 full stride cycles across flight)
      const stridePhase = u * Math.PI * 12 + t * 0.0006;
      runnerPrimary.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
      runnerPrimary.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
      updateHumanPose(runnerPrimary, stridePhase);

      morphGroup.position.copy(subjPos);
      morphGroup.rotation.y = u * Math.PI * 2.2 + t * 0.00025 + pointer.smoothX * 0.28;
      morphGroup.rotation.x = 0.12 - pointer.smoothY * 0.22;

      rimLight.position.set(subjPos.x - 3, subjPos.y + 2, subjPos.z + 3);
      fillLight.position.set(subjPos.x + 3, subjPos.y - 2, subjPos.z - 2);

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

      rgbShiftPass.uniforms['amount'].value = mocoState.rgbShift;
      stars.rotation.y = t * 0.00003;

      composer.render();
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
      composer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      emitNavHidden(false);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(raf);
      ctx.revert();
      starGeo.dispose();
      starMat.dispose();
      studioGrid.geometry.dispose();
      gridMats.forEach((m) => m.dispose());
      beamGeos.forEach((g) => g.dispose());
      beamMats.forEach((m) => m.dispose());
      nebulaMats.forEach((m) => m.dispose());
      nebTexBlue.dispose();
      nebTexViolet.dispose();
      nebTexEmerald.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      runnerGeos.forEach((g) => g.dispose());
      runnerMats.forEach((m) => m.dispose());
      weightPlaneGeo.dispose();
      weightPlaneMat.dispose();
      weightTex.dispose();
      spriteTex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      bloomPass.dispose();
      composer.dispose();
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
        className="relative h-full w-full bg-black overflow-hidden will-change-transform"
      >
        {/* Top-left blurred horizontal telemetry marquee */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 left-6 md:left-14 z-30 w-[260px] sm:w-[360px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
        >
          <div className="flex items-center gap-6 whitespace-nowrap font-mono text-[10px] tracking-[0.22em] text-slate-400/80 animate-pulse">
            <span>PRIVATE AI</span>
            <span className="text-cobalt-soft">0.0% EGRESS</span>
            <span>ON-PREM</span>
            <span className="text-emerald-verified">DAY-1 SAFETY</span>
            <span>OWNED MODELS</span>
          </div>
        </div>

        {/* Fine studio film grain + CRT scanlines */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          }}
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.045] mix-blend-overlay"
        />
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
          }}
          className="pointer-events-none absolute inset-0 z-30 opacity-45"
        />

        {/* Multi-Depth Parallax Code & Telemetry Matrices */}
        <div
          ref={codeLayerFarRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-12 z-[11] mix-blend-screen grid grid-cols-2 md:grid-cols-4 gap-6 p-8 font-mono text-[9px] leading-5 text-slate-400/20"
        >
          {Array.from({ length: 4 }).map((_, colIdx) => (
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
          className={`pointer-events-none absolute inset-x-0 -top-16 z-[12] mix-blend-screen grid grid-cols-2 md:grid-cols-4 gap-4 p-6 font-mono text-[10px] leading-5 text-cobalt-soft/25 transition-opacity duration-500 ${
            activeBeat === 1 ? 'opacity-100' : 'opacity-25'
          }`}
        >
          {Array.from({ length: 4 }).map((_, colIdx) => (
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

        {/* Beat 0: 0:09-0:12 Reference Preflight HUD + Framed Viewport */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-10 max-w-site mx-auto px-6 md:px-14 z-30 flex items-end justify-between transition-opacity duration-500 ${
            activeBeat === 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="hidden sm:block w-[320px] border border-white/25 bg-black/80 p-3.5 font-mono text-[10px] tracking-[0.14em] space-y-1.5">
            {preflightStep === 0 ? (
              METER_ROWS.map((row, idx) => {
                const filled =
                  meterStep >= 2
                    ? row.level
                    : meterStep === 1
                      ? Math.floor(row.level * 0.55)
                      : 4 + idx;
                return (
                  <div key={row.label} className="flex items-center justify-between gap-4">
                    <span className="text-slate-300">{row.label}</span>
                    <span className="text-white tracking-[0.05em]">
                      {'|'.repeat(filled)}
                      <span className="text-white/20">{'|'.repeat(22 - filled)}</span>
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="space-y-1">
                <div className="text-white mb-1">PREFLIGHT</div>
                {PREFLIGHT_ROWS.map((row, idx) => (
                  <div key={row.key} className="flex items-center justify-between gap-6 text-slate-300">
                    <span>&gt; {row.key}</span>
                    <span className={preflightStep > idx ? 'text-white' : 'text-white/25'}>
                      {preflightStep > idx ? row.status : '...'}
                    </span>
                  </div>
                ))}
                {preflightStep >= 4 && (
                  <div className="pt-1 text-cobalt-soft tracking-[0.18em]">READY FOR RUN</div>
                )}
              </div>
            )}
          </div>

          <div className="hidden lg:block relative w-[330px] h-[380px] border border-white/25">
            <span className="absolute -top-3 left-3 bg-white text-black px-2 py-0.5 font-mono text-[9px] tracking-widest">
              CORE 1.0
            </span>
          </div>
        </div>

        {/* Layer 3: Sharp Layout-Locked Kinetic Typography with Masked Line Reveals */}
        <div className="pointer-events-none relative z-20 h-full max-w-site mx-auto px-6 md:px-14 flex items-center">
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
