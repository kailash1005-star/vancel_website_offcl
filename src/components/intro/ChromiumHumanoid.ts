import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface ChromiumHumanoidRig {
  root: THREE.Group;
  updatePose: (
    timeMs: number,
    u: number,
    ms: number,
    disintegrate: number
  ) => void;
  dispose: () => void;
}

/**
 * Loads the rigged male-proportioned Xbot humanoid, applies liquid-chromium
 * and dark brushed-titanium PBR materials, and scrubs idle/run skeletal clips
 * with progressive disintegration fade.
 */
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
  loader.load(
    '/models/xbot-chrome.glb',
    (gltf) => {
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
    },
    undefined,
    () => {}
  );

  const updatePose = (
    timeMs: number,
    u: number,
    ms: number,
    disintegrate: number
  ) => {
    const runBlend = Math.min(1, u / 0.12);
    if (mixer) {
      if (idleAction) {
        idleAction.setEffectiveWeight(1 - runBlend);
        idleAction.time = (timeMs * 0.0004) % idleDuration;
      }
      if (runAction) {
        runAction.setEffectiveWeight(runBlend);
        const cycle = (u * 7.5 + ms * 3.2) % 1;
        runAction.time = (cycle < 0 ? cycle + 1 : cycle) * runDuration;
      }
      mixer.update(0);
    }

    const solidOpacity = Math.max(0, 1 - disintegrate);
    chromeShellMat.opacity = solidOpacity;
    muscleCoreMat.opacity = solidOpacity;
    root.visible = solidOpacity > 0.01;
  };

  const dispose = () => {
    mixer?.stopAllAction();
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };

  return { root, updatePose, dispose };
}

