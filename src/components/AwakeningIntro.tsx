import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RGBShiftShader } from 'three/examples/jsm/shaders/RGBShiftShader.js';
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

interface WireframeRunnerRig {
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

function createWireframeRunner(options?: {
  wireColor?: number;
  wireOpacity?: number;
  accentColor?: number;
  coreOpacity?: number;
  isGhost?: boolean;
}): WireframeRunnerRig {
  const wireColor = options?.wireColor ?? 0x93c5fd;
  const wireOpacity = options?.wireOpacity ?? 0.62;
  const accentColor = options?.accentColor ?? 0x8b5cf6;
  const coreOpacity = options?.coreOpacity ?? 0.72;
  const isGhost = options?.isGhost ?? false;

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const wireMat = new THREE.MeshBasicMaterial({
    color: wireColor,
    wireframe: true,
    transparent: true,
    opacity: wireOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const accentWireMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    wireframe: true,
    transparent: true,
    opacity: wireOpacity * 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x050814,
    metalness: 0.92,
    roughness: 0.22,
    transparent: true,
    opacity: isGhost ? 0 : coreOpacity,
  });
  const nodeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: isGhost ? wireOpacity * 0.65 : 0.92,
    blending: THREE.AdditiveBlending,
  });
  mats.push(wireMat, accentWireMat, coreMat, nodeMat);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const makeLimbSegment = (
    topR: number,
    botR: number,
    length: number,
    radialSegs = 12,
    heightSegs = 6,
    useAccent = false
  ) => {
    const group = new THREE.Group();
    const geo = trackGeo(
      new THREE.CylinderGeometry(topR, botR, length, radialSegs, heightSegs, false)
    );
    geo.translate(0, -length * 0.5, 0);
    if (!isGhost) {
      const coreGeo = trackGeo(
        new THREE.CylinderGeometry(topR * 0.74, botR * 0.74, length * 0.96, radialSegs, 1, false)
      );
      coreGeo.translate(0, -length * 0.5, 0);
      group.add(new THREE.Mesh(coreGeo, coreMat));
    }
    group.add(new THREE.Mesh(geo, useAccent ? accentWireMat : wireMat));
    return group;
  };

  const makeJointNode = (radius: number) => {
    const g = new THREE.Group();
    const ringGeo = trackGeo(new THREE.TorusGeometry(radius, radius * 0.16, 8, 18));
    const ring = new THREE.Mesh(ringGeo, nodeMat);
    ring.rotation.y = Math.PI / 2;
    g.add(ring);
    if (!isGhost) {
      const dotGeo = trackGeo(new THREE.OctahedronGeometry(radius * 0.52, 0));
      g.add(new THREE.Mesh(dotGeo, accentWireMat));
    }
    return g;
  };

  const root = new THREE.Group();

  // Pelvis (anatomical hip girdle)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.98, 0);
  root.add(pelvis);

  const pelvisGeo = trackGeo(new THREE.CylinderGeometry(0.155, 0.135, 0.2, 14, 4));
  pelvisGeo.scale(1.18, 1, 0.78);
  pelvis.add(new THREE.Mesh(pelvisGeo, wireMat));
  if (!isGhost) {
    const pCore = trackGeo(new THREE.CylinderGeometry(0.12, 0.1, 0.18, 12, 1));
    pCore.scale(1.12, 1, 0.72);
    pelvis.add(new THREE.Mesh(pCore, coreMat));
  }

  // Spine & sculpted ribcage chest
  const spine = new THREE.Group();
  spine.position.set(0, 0.1, 0);
  pelvis.add(spine);

  const waistGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.14, 0.24, 14, 4));
  waistGeo.scale(1.15, 1, 0.76);
  waistGeo.translate(0, 0.12, 0);
  spine.add(new THREE.Mesh(waistGeo, accentWireMat));

  const chest = new THREE.Group();
  chest.position.set(0, 0.24, 0);
  spine.add(chest);

  // Tapered anatomical ribcage
  const chestPts = [
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.195, 0.14),
    new THREE.Vector2(0.215, 0.28),
    new THREE.Vector2(0.175, 0.38),
    new THREE.Vector2(0.08, 0.42),
  ];
  const chestGeo = trackGeo(new THREE.LatheGeometry(chestPts, 16));
  chestGeo.scale(1.18, 1, 0.74);
  chest.add(new THREE.Mesh(chestGeo, wireMat));
  if (!isGhost) {
    const chestCore = trackGeo(new THREE.LatheGeometry(chestPts, 12));
    chestCore.scale(1.06, 0.96, 0.66);
    chest.add(new THREE.Mesh(chestCore, coreMat));
  }

  // Dorsal spine energy line
  const spineLineGeo = trackGeo(
    new THREE.CylinderGeometry(0.016, 0.016, 0.58, 6, 8)
  );
  spineLineGeo.translate(0, 0.18, -0.11);
  chest.add(new THREE.Mesh(spineLineGeo, nodeMat));

  // Neck & sculpted wireframe cranium
  const head = new THREE.Group();
  head.position.set(0, 0.45, 0.02);
  chest.add(head);

  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.068, 0.11, 10, 3));
  neckGeo.translate(0, 0.04, 0);
  head.add(new THREE.Mesh(neckGeo, accentWireMat));

  const skullGeo = trackGeo(new THREE.IcosahedronGeometry(0.125, 2));
  skullGeo.scale(0.86, 1.12, 0.98);
  skullGeo.translate(0, 0.19, 0.01);
  head.add(new THREE.Mesh(skullGeo, wireMat));
  if (!isGhost) {
    const skullCore = trackGeo(new THREE.IcosahedronGeometry(0.1, 1));
    skullCore.scale(0.82, 1.06, 0.92);
    skullCore.translate(0, 0.19, 0.01);
    head.add(new THREE.Mesh(skullCore, coreMat));

    const visorGeo = trackGeo(new THREE.TorusGeometry(0.095, 0.008, 6, 18, Math.PI * 0.72));
    const visor = new THREE.Mesh(visorGeo, nodeMat);
    visor.position.set(0, 0.2, 0.04);
    visor.rotation.x = Math.PI / 2;
    visor.rotation.z = -Math.PI * 0.86;
    head.add(visor);
  }

  // Arms (L & R)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.36, 0);
    chest.add(shoulder);
    shoulder.add(makeJointNode(0.055));
    shoulder.add(makeLimbSegment(0.062, 0.048, 0.31, 10, 5));

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.31, 0);
    shoulder.add(elbow);
    elbow.add(makeJointNode(0.042));
    elbow.add(makeLimbSegment(0.048, 0.034, 0.28, 10, 5, true));

    const handGeo = trackGeo(new THREE.OctahedronGeometry(0.042, 1));
    handGeo.scale(0.55, 1.45, 0.85);
    handGeo.translate(0, -0.32, 0.01);
    elbow.add(new THREE.Mesh(handGeo, wireMat));

    return { shoulder, elbow };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Legs (L & R)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.115, -0.05, 0);
    pelvis.add(hip);
    hip.add(makeJointNode(0.062));
    hip.add(makeLimbSegment(0.098, 0.068, 0.44, 12, 6));

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);
    knee.add(makeJointNode(0.052));
    knee.add(makeLimbSegment(0.068, 0.044, 0.44, 12, 6, true));

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.44, 0);
    knee.add(ankle);
    ankle.add(makeJointNode(0.036));

    const footGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.055, 0.22, 2, 1, 4));
    footGeo.translate(0, -0.035, 0.065);
    ankle.add(new THREE.Mesh(footGeo, wireMat));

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

function updateRunnerPose(rig: WireframeRunnerRig, phase: number) {
  // Natural forward sprint lean, vertical stride bounce & pelvic counter-twist
  rig.pelvis.position.y = 0.96 + Math.abs(Math.sin(phase)) * 0.11;
  rig.pelvis.rotation.x = 0.16;
  rig.pelvis.rotation.y = Math.sin(phase) * 0.14;
  rig.pelvis.rotation.z = Math.cos(phase) * 0.04;

  rig.spine.rotation.x = 0.12;
  rig.chest.rotation.y = -Math.sin(phase) * 0.22;
  rig.head.rotation.x = -0.18;
  rig.head.rotation.y = Math.sin(phase) * 0.08;

  const setLeg = (
    hip: THREE.Group,
    knee: THREE.Group,
    ankle: THREE.Group,
    p: number
  ) => {
    const swing = Math.sin(p);
    const recover = Math.cos(p);
    // Negative X rotates thigh forward in Three.js (+Z forward)
    hip.rotation.x = -swing * 0.92 - 0.14;
    // Knee flexes backward (+X rotation)
    const kneeFlex = recover > 0 ? 0.22 + recover * 1.38 : 0.22 + Math.max(0, -swing) * 0.45;
    knee.rotation.x = kneeFlex;
    ankle.rotation.x = -0.15 + swing * 0.32;
  };

  const setArm = (shoulder: THREE.Group, elbow: THREE.Group, p: number) => {
    const swing = Math.sin(p);
    shoulder.rotation.x = -swing * 0.84 + 0.08;
    shoulder.rotation.z = shoulder === rig.shoulderL ? -0.1 : 0.1;
    // Elbow stays bent forward (-X rotation)
    elbow.rotation.x = -1.28 - Math.cos(p) * 0.38;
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

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardsHostRef = useRef<HTMLDivElement>(null);
  const contentStageRef = useRef<HTMLDivElement>(null);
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
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x02040a, 0.032);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);

    // Three.js Post-Processing Pipeline: UnrealBloomPass + RGBShiftShader (0:09-0:31 CRT aesthetic)
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.68, 0.55, 0.45);
    const rgbShiftPass = new ShaderPass(RGBShiftShader);
    rgbShiftPass.uniforms['amount'].value = 0.0014;
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(rgbShiftPass);
    composer.addPass(outputPass);

    // Cinematic Studio + Electric Violet / Cool White Lighting
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.9);
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.8);
    keyLight.position.set(6, 8, 8);
    const rimLight = new THREE.PointLight(0x7c3aed, 16, 26);
    const fillLight = new THREE.PointLight(0x3b82f6, 10, 22);
    scene.add(ambient, keyLight, rimLight, fillLight);

    const spriteTex = createGlowSprite();

    // 1. Deep 3D Space Starfield
    const starCoords = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const sWhite = new THREE.Color('#F8FAFC');
    const sBlue = new THREE.Color('#93C5FD');
    const sViolet = new THREE.Color('#8B5CF6');
    for (let i = 0; i < STAR_COUNT; i++) {
      starCoords[i * 3] = (Math.random() - 0.5) * 44;
      starCoords[i * 3 + 1] = (Math.random() - 0.5) * 28;
      starCoords[i * 3 + 2] = 6 - Math.random() * 48;
      const sc = i % 5 === 0 ? sViolet : i % 2 === 0 ? sBlue : sWhite;
      starColors[i * 3] = sc.r;
      starColors[i * 3 + 1] = sc.g;
      starColors[i * 3 + 2] = sc.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.085,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Volumetric 3D Space Nebulae along MoCo flight path
    const nebTexBlue = createNebulaTexture('rgba(37,99,235,0.38)', 'rgba(30,58,138,0.14)');
    const nebTexViolet = createNebulaTexture('rgba(124,58,237,0.36)', 'rgba(49,46,129,0.14)');
    const nebTexEmerald = createNebulaTexture('rgba(16,185,129,0.22)', 'rgba(6,78,59,0.08)');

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
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      nebulaMats.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(n.pos[0], n.pos[1], n.pos[2]);
      sprite.scale.set(n.scale, n.scale * 0.72, 1);
      scene.add(sprite);
    });

    // 3. Scroll-Driven Wireframe Human Runner + Sleek Wireframe Space Stations
    const runnerGeos: THREE.BufferGeometry[] = [];
    const runnerMats: THREE.Material[] = [];

    const runnerPrimary = createWireframeRunner({
      wireColor: 0x93c5fd,
      accentColor: 0x8b5cf6,
      wireOpacity: 0.72,
      coreOpacity: 0.78,
    });
    runnerPrimary.root.scale.setScalar(1.38);
    scene.add(runnerPrimary.root);
    runnerGeos.push(...runnerPrimary.geos);
    runnerMats.push(...runnerPrimary.mats);

    const runnerEcho1 = createWireframeRunner({
      wireColor: 0x3b82f6,
      accentColor: 0x7c3aed,
      wireOpacity: 0.26,
      isGhost: true,
    });
    runnerEcho1.root.scale.setScalar(1.36);
    scene.add(runnerEcho1.root);
    runnerGeos.push(...runnerEcho1.geos);
    runnerMats.push(...runnerEcho1.mats);

    const runnerEcho2 = createWireframeRunner({
      wireColor: 0x8b5cf6,
      accentColor: 0x60a5fa,
      wireOpacity: 0.13,
      isGhost: true,
    });
    runnerEcho2.root.scale.setScalar(1.34);
    scene.add(runnerEcho2.root);
    runnerGeos.push(...runnerEcho2.geos);
    runnerMats.push(...runnerEcho2.mats);

    // Architectural Wireframe Landmarks along the corridor
    const stationCoords = [
      new THREE.Vector3(1.15, -1.15, 0.0),   // Station 0: Start Horizon
      new THREE.Vector3(-5.2, 1.4, -10.5),   // Station 1: Wireframe Data Matrix
      new THREE.Vector3(5.6, -1.8, -21.5),   // Station 2: Geodesic Neural Sphere
      new THREE.Vector3(-0.5, 0.6, -32.0),   // Station 3: Wireframe Containment Prism
    ];

    const stationGroups = stationCoords.map((pos) => {
      const g = new THREE.Group();
      g.position.copy(pos);
      scene.add(g);
      return g;
    });

    const stationWireMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stationAccentMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    runnerMats.push(stationWireMat, stationAccentMat);

    // Station 1: Wireframe Data Matrix Planes
    for (let p = 0; p < 4; p++) {
      const planeGeo = new THREE.PlaneGeometry(3.2, 2.2, 8, 6);
      runnerGeos.push(planeGeo);
      const plane = new THREE.Mesh(planeGeo, p % 2 === 0 ? stationWireMat : stationAccentMat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = (p - 1.5) * 0.55;
      stationGroups[1].add(plane);
    }

    // Station 2: Geodesic Neural Wireframe Sphere
    const geoSphereOuter = new THREE.IcosahedronGeometry(1.75, 2);
    const geoSphereInner = new THREE.IcosahedronGeometry(1.15, 1);
    runnerGeos.push(geoSphereOuter, geoSphereInner);
    stationGroups[2].add(new THREE.Mesh(geoSphereOuter, stationWireMat));
    stationGroups[2].add(new THREE.Mesh(geoSphereInner, stationAccentMat));

    // Station 3: Wireframe Containment Prism
    const prismOuter = new THREE.OctahedronGeometry(1.7, 1);
    const prismInner = new THREE.TetrahedronGeometry(1.05, 0);
    runnerGeos.push(prismOuter, prismInner);
    stationGroups[3].add(new THREE.Mesh(prismOuter, stationWireMat));
    stationGroups[3].add(new THREE.Mesh(prismInner, stationAccentMat));

    // Morphing particle aura traveling with the first-person camera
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
      size: 0.058,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const morphGroup = new THREE.Group();
    const points = new THREE.Points(particleGeo, particleMat);
    morphGroup.add(points);

    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.015, 16, 96);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      metalness: 0.9,
      roughness: 0.18,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.5,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;

    const ringGeo2 = new THREE.TorusGeometry(2.75, 0.011, 16, 96);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.22,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.28;

    morphGroup.add(ring1, ring2);
    scene.add(morphGroup);

    const subjectCurve = new THREE.CatmullRomCurve3([
      stationCoords[0],
      stationCoords[1],
      stationCoords[2],
      stationCoords[3],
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
              x: spec.fromX,
              y: 40,
              scale: 0.62,
              rotateY: spec.rotY,
              opacity: 0,
              filter: 'blur(8px)',
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotateY: spec.rotY * 0.3,
              opacity: 1,
              filter: 'blur(0px)',
              duration: dur * 0.45,
              ease: 'power2.out',
            },
            spec.startAt
          ).to(
            card,
            {
              x: spec.toX,
              y: -36,
              scale: 1.28,
              rotateY: -spec.rotY * 0.5,
              opacity: 0,
              filter: 'blur(10px)',
              duration: dur * 0.55,
              ease: 'power2.in',
            },
            spec.startAt + dur * 0.45
          );
        });
      }

      if (contentStageRef.current) {
        tl.fromTo(
          contentStageRef.current,
          { x: 0, y: 0 },
          { x: 44, y: -24, duration: 0.9, ease: 'none' },
          0
        );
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
    const echo1Pos = new THREE.Vector3();
    const echo2Pos = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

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
      subjectCurve.getPointAt(Math.max(0, u - 0.016), echo1Pos);
      subjectCurve.getPointAt(Math.max(0, u - 0.032), echo2Pos);
      cameraCurve.getPointAt(u, camPos);

      // Scroll-driven Wireframe Human Running Biomechanics (6 full stride cycles across flight)
      const stridePhase = u * Math.PI * 14 + t * 0.0008;
      runnerPrimary.root.position.set(subjPos.x, subjPos.y - 1.35, subjPos.z);
      runnerPrimary.root.lookAt(subjAhead.x, subjAhead.y - 1.35, subjAhead.z);
      updateRunnerPose(runnerPrimary, stridePhase);

      runnerEcho1.root.position.set(echo1Pos.x, echo1Pos.y - 1.35, echo1Pos.z);
      runnerEcho1.root.lookAt(subjPos.x, subjPos.y - 1.35, subjPos.z);
      updateRunnerPose(runnerEcho1, stridePhase - 0.55);

      runnerEcho2.root.position.set(echo2Pos.x, echo2Pos.y - 1.35, echo2Pos.z);
      runnerEcho2.root.lookAt(echo1Pos.x, echo1Pos.y - 1.35, echo1Pos.z);
      updateRunnerPose(runnerEcho2, stridePhase - 1.1);

      morphGroup.position.copy(subjPos);
      morphGroup.rotation.y = u * Math.PI * 2.2 + t * 0.00025 + pointer.smoothX * 0.28;
      morphGroup.rotation.x = 0.12 - pointer.smoothY * 0.22;

      stationGroups.forEach((sg, idx) => {
        sg.rotation.y = t * (0.0003 + idx * 0.00008) + pointer.smoothX * 0.22;
        sg.rotation.x = (idx === 0 ? 0.08 : 0) + Math.sin(t * 0.0004 + idx) * 0.08 - pointer.smoothY * 0.16;
      });

      ring1.rotation.z = t * 0.00038;
      ring2.rotation.x = -t * 0.0003;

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
      lookTarget.set(subjPos.x - 0.55, subjPos.y, subjPos.z);
      camera.lookAt(lookTarget);
      camera.rotateZ(mocoState.roll);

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
      nebulaMats.forEach((m) => m.dispose());
      nebTexBlue.dispose();
      nebTexViolet.dispose();
      nebTexEmerald.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      runnerGeos.forEach((g) => g.dispose());
      runnerMats.forEach((m) => m.dispose());
      spriteTex.dispose();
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

        {/* CRT scanlines overlay (0:09-0:31 reference) */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
          }}
          className="pointer-events-none absolute inset-0 z-30 opacity-50"
        />

        {/* Beat 2 Scrolling Code Matrix Backdrop */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[4] grid grid-cols-2 md:grid-cols-4 gap-4 p-6 font-mono text-[10px] leading-5 text-slate-400/25 transition-opacity duration-500 ${
            activeBeat === 1 || activeBeat === 2 ? 'opacity-100' : 'opacity-0'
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

        {/* Layer 1: Z-Depth Flying Frosted Glass Telemetry Cards */}
        <div
          ref={cardsHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden [perspective:1200px]"
        >
          {FLOATING_CARDS.map((card) => (
            <div
              key={card.id}
              className={`autopilot-float-card hidden md:block absolute opacity-0 w-[230px] rounded-2xl border border-white/20 bg-white/[0.06] backdrop-blur-xl px-4 py-3.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] font-mono will-change-transform ${card.posClass}`}
            >
              <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-slate-400">
                <span>{card.label}</span>
                <span className="text-cobalt-soft">{card.tag}</span>
              </div>
              <div className="mt-2 text-sm font-semibold tracking-wider text-white">
                {card.value}
              </div>
              <div className="mt-2.5 h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
                <div className="h-full w-2/3 bg-gradient-to-r from-cobalt to-emerald-verified" />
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

        {/* Layer 3: Foreground Kinetic Content with Depth-of-Field Blur */}
        <div className="pointer-events-none relative z-20 h-full max-w-site mx-auto px-6 md:px-14 flex items-center">
          <div ref={contentStageRef} className="relative w-full max-w-[580px] min-h-[260px] will-change-transform">
            {WALKTHROUGH_BEATS.map((beat, idx) => {
              const isActive = idx === activeBeat;
              return (
                <div
                  key={beat.id}
                  className={`absolute inset-0 flex flex-col justify-center transition-all duration-700 ease-expo ${
                    isActive
                      ? 'opacity-100 translate-y-0 translate-x-0 blur-0'
                      : idx < activeBeat
                        ? 'opacity-0 -translate-y-8 -translate-x-6 blur-[10px]'
                        : 'opacity-0 translate-y-8 translate-x-6 blur-[10px]'
                  }`}
                >
                  <span className="font-mono text-xs tracking-[0.28em] uppercase text-cobalt-soft">
                    {beat.eyebrow}
                  </span>

                  <h2 className="mt-4 font-display font-semibold tracking-[-0.04em] text-[clamp(2.4rem,5vw,4.35rem)] leading-[1.02] text-white">
                    {beat.headline}
                  </h2>

                  <p className="mt-5 text-base md:text-lg leading-[1.6] text-slate-300 max-w-[42ch]">
                    {beat.sub}
                  </p>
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
