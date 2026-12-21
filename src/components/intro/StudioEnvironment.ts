import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface StudioEnvironmentRig {
  ambient: THREE.AmbientLight;
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  rimLight: THREE.PointLight;
  platinumPortalLight: THREE.PointLight;
  floorGrid: THREE.GridHelper;
  updateLighting: (
    wake: number,
    transitionT: number,
    subjectPos: THREE.Vector3
  ) => void;
  dispose: () => void;
}

/**
 * Creates the dark architectural studio environment (#05070B),
 * RoomEnvironment reflection probe, reflective floor plane, and 3-point cinema lighting.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): StudioEnvironmentRig {
  const bgColor = new THREE.Color(0x05070b);
  const platinumColor = new THREE.Color(0xf4f7fb);
  const workingBg = new THREE.Color(0x05070b);

  scene.background = workingBg;
  scene.fog = new THREE.FogExp2(0x05070b, 0.042);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();

  // 3-point cinema lighting + distant platinum transition light
  const ambient = new THREE.AmbientLight(0x94a3b8, 0.22);
  const keyLight = new THREE.DirectionalLight(0xf8fafc, 0.25);
  keyLight.position.set(5, 8, 7);

  const fillLight = new THREE.DirectionalLight(0x475569, 0.15);
  fillLight.position.set(-6, 3, 4);

  const rimLight = new THREE.PointLight(0xcbd5e1, 0.5, 24);
  const platinumPortalLight = new THREE.PointLight(0xf4f7fb, 0, 48);
  scene.add(ambient, keyLight, fillLight, rimLight, platinumPortalLight);

  // Subtle architectural studio floor grid + low-roughness dark reflective floor
  const floorGeo = new THREE.PlaneGeometry(90, 90);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x05070b,
    metalness: 0.85,
    roughness: 0.28,
    envMapIntensity: 0.4,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, -2.52, -16);
  scene.add(floorMesh);

  const floorGrid = new THREE.GridHelper(68, 48, 0x334155, 0x0f172a);
  floorGrid.position.set(0, -2.5, -16);
  const gridMats = Array.isArray(floorGrid.material)
    ? floorGrid.material
    : [floorGrid.material];
  gridMats.forEach((m) => {
    m.transparent = true;
    m.opacity = 0;
  });
  scene.add(floorGrid);

  const updateLighting = (
    wake: number,
    transitionT: number,
    subjectPos: THREE.Vector3
  ) => {
    ambient.intensity = 0.22 + wake * 0.34 + transitionT * 1.4;
    keyLight.intensity = 0.25 + wake * 1.75 + transitionT * 1.6;
    fillLight.intensity = 0.15 + wake * 0.65 + transitionT * 1.2;
    rimLight.intensity = 0.5 + wake * 4.5;
    rimLight.position.set(subjectPos.x - 3, subjectPos.y + 2, subjectPos.z + 3);

    // Distant platinum light blooms during dark-to-platinum spatial transition
    platinumPortalLight.intensity = transitionT * 28;
    platinumPortalLight.position.set(subjectPos.x, subjectPos.y + 1.5, subjectPos.z - 8);

    gridMats.forEach((m) => {
      m.opacity = wake * 0.11 * (1 - transitionT);
    });

    workingBg.copy(bgColor).lerp(platinumColor, Math.pow(transitionT, 1.4));
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(workingBg);
      scene.fog.density = 0.042 * (1 - transitionT * 0.7);
    }
    renderer.toneMappingExposure = 0.95 + transitionT * 0.85;
  };

  const dispose = () => {
    floorGeo.dispose();
    floorMat.dispose();
    floorGrid.geometry.dispose();
    gridMats.forEach((m) => m.dispose());
    envRT.dispose();
    pmremGenerator.dispose();
  };

  return {
    ambient,
    keyLight,
    fillLight,
    rimLight,
    platinumPortalLight,
    floorGrid,
    updateLighting,
    dispose,
  };
}

