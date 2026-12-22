import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface ChromiumHumanoidRig {
  root: THREE.Group;
  updatePose: (
    timeMs: number,
    u: number,
    ms: number,
    portalRun?: number,
    motion?: number
  ) => void;
  dispose: () => void;
}

/**
 * Loads the rigged male-proportioned Xbot humanoid, applies liquid-chromium
 * and dark brushed-titanium PBR materials, and scrubs idle/run skeletal clips
 * with progressive disintegration fade.
 */
const ROBOT_URL = '/models/xbot-chrome.glb';
let robotBytes: Promise<ArrayBuffer> | null = null;

/**
 * Start downloading the robot model (about 2.9 MB) in the background, at low priority, so it
 * never competes with the logo intro. Safe to call more than once.
 */
export function preloadRobotModel() {
  if (!robotBytes) {
    robotBytes = fetch(ROBOT_URL, { priority: 'low' } as RequestInit).then((r) => {
      if (!r.ok) throw new Error(`robot model ${r.status}`);
      return r.arrayBuffer();
    });
    robotBytes.catch(() => {
      robotBytes = null;
    });
  }
  return robotBytes;
}

export function createChromiumHumanoid(scene: THREE.Scene): ChromiumHumanoidRig {
  const root = new THREE.Group();
  scene.add(root);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const chromeShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe3ee,
    metalness: 1.0,
    roughness: 0.09,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    iridescence: 0.08,
    envMapIntensity: 0.88,
    transparent: true,
    opacity: 1,
  });
  const muscleCoreMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.9,
    roughness: 0.32,
    envMapIntensity: 0.65,
    transparent: true,
    opacity: 1,
  });
  mats.push(chromeShellMat, muscleCoreMat);

  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;
  let idleDuration = 1;
  let runDuration = 1;

  const loader = new GLTFLoader();
  let disposed = false;
  const onLoad = (gltf: { scene: THREE.Group; animations: THREE.AnimationClip[] }) => {
      if (disposed) return;
      {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const s = 2.75 / maxDim;

      // Broaden chest/shoulders for an athletic male robot V-taper silhouette
      model.scale.set(s * 1.12, s, s * 1.06);
      box.setFromObject(model);
      const center = new THREE.Vector3();
      box.getCenter(center);
      model.position.set(-center.x, -box.min.y, -center.z);

      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry) geos.push(m.geometry);
          const name = m.name.toLowerCase();
          m.material =
            name.includes('001') || name.includes('surface')
              ? chromeShellMat
              : muscleCoreMat;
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

      root.add(model);

      mixer = new THREE.AnimationMixer(model);
      const idleClip = gltf.animations.find(
        (a) => a.name.toLowerCase() === 'idle'
      );
      const runClip = gltf.animations.find(
        (a) => a.name.toLowerCase() === 'run'
      );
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
      }
  };
  // Use the bytes already fetched in the background; fall back to a normal load.
  preloadRobotModel()
    .then((buf) => loader.parse(buf, '/models/', onLoad, () => {}))
    .catch(() => loader.load(ROBOT_URL, onLoad, undefined, () => {}));

  // Stride phase advances with time, at a pace set by how fast the visitor is scrolling, so the
  // legs never spin out on a fast flick and never freeze mid-stride when scrolling stops.
  let gaitPhase = 0;
  let lastTime = 0;

  const updatePose = (
    timeMs: number,
    u: number,
    ms: number,
    portalRun = 0,
    motion = 0
  ) => {
    const dt = lastTime ? Math.min(0.05, (timeMs - lastTime) / 1000) : 0;
    lastTime = timeMs;
    const runBlend = Math.min(1, u / 0.12);
    const sprinting = ms > 0.001 || portalRun > 0.001;
    const pace = sprinting ? 0.9 + motion * 1.1 : 0.45 + motion * 1.15; // stride cycles per second
    gaitPhase = (gaitPhase + dt * pace) % 1;
    // When the visitor pauses, settle into a softer, breathing stance instead of a frozen stride.
    const settle = sprinting ? 0 : (1 - motion) * 0.45;
    const runWeight = runBlend * (1 - settle);
    if (mixer) {
      if (idleAction) {
        idleAction.setEffectiveWeight(1 - runWeight);
        idleAction.time = (timeMs * 0.0004) % idleDuration;
      }
      if (runAction) {
        runAction.setEffectiveWeight(runWeight);
        runAction.time = gaitPhase * runDuration;
      }
      mixer.update(0);
    }

    chromeShellMat.opacity = 1;
    muscleCoreMat.opacity = 1;
    root.visible = true;
  };

  const dispose = () => {
    disposed = true;
    mixer?.stopAllAction();
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };

  return { root, updatePose, dispose };
}

