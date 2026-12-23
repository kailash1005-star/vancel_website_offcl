import * as THREE from 'three';
import { RUN_DISTANCE, RUN_START_X } from './timing';

export interface NeuralAndMarqueeRig {
  updateNeuralField: (
    timeMs: number,
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3
  ) => void;
  updateMarquee: (
    ms: number,
    inSprintFinale: boolean,
    portalRun: number,
    camera: THREE.PerspectiveCamera
  ) => void;
  dispose: () => void;
}

/**
 * Manages the Beat 2 volumetric spatial neural lattice and the Beat 4
 * right-to-left marquee banner plane behind the left-to-right chrome robot.
 */
export function createNeuralAndMarqueeScene(
  scene: THREE.Scene
): NeuralAndMarqueeRig {
  // Volumetric 3D spatial neural nodes & synaptic connections around Beat 2
  const neuralGroup = new THREE.Group();
  const nodeCount = 42;
  const nodeCoords: THREE.Vector3[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const theta = i * 2.39996;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const r = 2.6 + (i % 3) * 0.75;
    nodeCoords.push(
      new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.75,
        r * Math.sin(phi) * Math.sin(theta)
      )
    );
  }

  const linePositions: number[] = [];
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      if (nodeCoords[i].distanceTo(nodeCoords[j]) < 2.2) {
        linePositions.push(
          nodeCoords[i].x,
          nodeCoords[i].y,
          nodeCoords[i].z,
          nodeCoords[j].x,
          nodeCoords[j].y,
          nodeCoords[j].z
        );
      }
    }
  }
  const neuralLineGeo = new THREE.BufferGeometry();
  neuralLineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
  const neuralLineMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0,
  });
  neuralGroup.add(new THREE.LineSegments(neuralLineGeo, neuralLineMat));

  const nodePositions = new Float32Array(nodeCount * 3);
  nodeCoords.forEach((p, idx) => {
    nodePositions[idx * 3] = p.x;
    nodePositions[idx * 3 + 1] = p.y;
    nodePositions[idx * 3 + 2] = p.z;
  });
  const neuralPtsGeo = new THREE.BufferGeometry();
  neuralPtsGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(nodePositions, 3)
  );
  const neuralPtsMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 0.08,
    transparent: true,
    opacity: 0,
  });
  neuralGroup.add(new THREE.Points(neuralPtsGeo, neuralPtsMat));
  scene.add(neuralGroup);

  // Beat 4: Giant White Right-to-Left Marquee Banner behind Left-to-Right Chrome Human
  const marqueeCanvas = document.createElement('canvas');
  marqueeCanvas.width = 2048;
  marqueeCanvas.height = 512;
  const marqueeCtx = marqueeCanvas.getContext('2d');
  const marqueeTex = new THREE.CanvasTexture(marqueeCanvas);
  marqueeTex.minFilter = THREE.LinearFilter;

  const marqueePlaneGeo = new THREE.PlaneGeometry(28, 7);
  const marqueePlaneMat = new THREE.MeshBasicMaterial({
    map: marqueeTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const marqueePlane = new THREE.Mesh(marqueePlaneGeo, marqueePlaneMat);
  marqueePlane.visible = false;
  scene.add(marqueePlane);

  const CANVAS_W = 2048;
  const PLANE_W = 28;
  const PX_PER_UNIT = CANVAS_W / PLANE_W;
  const PHRASE = 'OWN YOUR INTELLIGENCE   \u2022   PRIVATE AI   \u2022   DAY-ONE SAFETY   ';
  const LEAD = 'OWN YOUR INTELLIGENCE';
  const FONT = '800 196px Figtree, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  // Visible slice of the banner (canvas px), refreshed from the camera every frame.
  let visLeft = 584;
  let visRight = 1464;

  /**
   * The banner slides right-to-left so that, over the whole sprint, "OWN YOUR INTELLIGENCE"
   * passes through the visible slice in full: it starts with "OWN" at the left edge and ends with
   * "INTELLIGENCE" at the right edge. The slide is linear in sprint progress, the same progress
   * that moves the robot, so the two stay locked together at a steady pace.
   */
  const drawMarqueeBanner = (sprintProgress: number) => {
    if (!marqueeCtx) return;
    marqueeCtx.clearRect(0, 0, CANVAS_W, 512);
    marqueeCtx.font = FONT;
    marqueeCtx.fillStyle = '#FFFFFF';
    marqueeCtx.textBaseline = 'middle';
    const textWidth = marqueeCtx.measureText(PHRASE).width;
    const leadWidth = marqueeCtx.measureText(LEAD).width;
    const margin = 56;
    const start = visLeft + margin;
    const travel = Math.max(0, leadWidth - (visRight - visLeft) + margin * 2);
    const offsetX = start - Math.min(1, Math.max(0, sprintProgress)) * travel;
    marqueeCtx.fillText(PHRASE, offsetX, 260);
    marqueeCtx.fillText(PHRASE, offsetX + textWidth, 260);
    marqueeTex.needsUpdate = true;
  };
  drawMarqueeBanner(0);

  const updateNeuralField = (
    timeMs: number,
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3
  ) => {
    if (inSprintFinale) {
      neuralGroup.visible = false;
      return;
    }
    const blend =
      u < 0.38 || u > 0.72
        ? 0
        : u < 0.46
          ? (u - 0.38) / 0.08
          : u > 0.64
            ? (0.72 - u) / 0.08
            : 1;

    neuralGroup.visible = blend > 0.01;
    neuralLineMat.opacity = blend * 0.2;
    neuralPtsMat.opacity = blend * 0.45;
    if (neuralGroup.visible) {
      neuralGroup.position.copy(subjectPos);
      neuralGroup.rotation.y = timeMs * 0.00018 + u * 2.2;
      neuralGroup.rotation.x = Math.sin(timeMs * 0.00015) * 0.12;
    }
  };

  const updateMarquee = (
    ms: number,
    inSprintFinale: boolean,
    portalRun: number,
    camera: THREE.PerspectiveCamera
  ) => {
    if (!inSprintFinale || portalRun > 0.48) {
      marqueePlane.visible = false;
      return;
    }
    const sprintBlend = ms < 0.08 ? ms / 0.08 : Math.max(0, 1 - portalRun * 2.1);
    const runnerX = RUN_START_X + ms * RUN_DISTANCE;
    const runnerY = -0.35;
    const runnerZ = -31.8;

    marqueePlane.visible = sprintBlend > 0.01;
    marqueePlaneMat.opacity = sprintBlend;
    marqueePlane.rotation.set(0, 0, 0);
    marqueePlane.position.set(runnerX * 0.18, runnerY + 0.1 + portalRun * 0.4, runnerZ - 2.8 - portalRun * 3.5);

    // How much of the banner the camera actually sees (depends on screen shape and lens).
    const depth = Math.max(1, camera.position.z - marqueePlane.position.z);
    const halfW = depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const centre = CANVAS_W / 2 + (camera.position.x - marqueePlane.position.x) * PX_PER_UNIT;
    // 0.86: the plane sits slightly off-axis and the lens trims a little at the edges.
    const halfPx = Math.min(CANVAS_W / 2, halfW * PX_PER_UNIT * 0.86);
    visLeft = Math.max(0, centre - halfPx);
    visRight = Math.min(CANVAS_W, centre + halfPx);

    drawMarqueeBanner(ms);
  };

  const dispose = () => {
    neuralLineGeo.dispose();
    neuralLineMat.dispose();
    neuralPtsGeo.dispose();
    neuralPtsMat.dispose();
    marqueePlaneGeo.dispose();
    marqueePlaneMat.dispose();
    marqueeTex.dispose();
  };

  return { updateNeuralField, updateMarquee, dispose };
}

