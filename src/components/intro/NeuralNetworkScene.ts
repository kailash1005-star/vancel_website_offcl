import * as THREE from 'three';

export interface NeuralAndMarqueeRig {
  updateWeightMatrix: (
    timeMs: number,
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3,
    cameraPos: THREE.Vector3
  ) => void;
  updateLeaderboard: (
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3,
    cameraPos: THREE.Vector3
  ) => void;
  updateMarquee: (
    ms: number,
    inSprintFinale: boolean,
    cameraPos: THREE.Vector3
  ) => void;
  dispose: () => void;
}

const LEADERBOARD_ROWS = [
  { rank: '1', model: 'claude-opus-4-6', votes: '6,594', score: 1174.67, delta: '-5.16 +6.10', pct: 0.96, color: '#A64B31' },
  { rank: '1', model: 'claude-opus-4-6 (Thinking)', votes: '6,021', score: 1171.65, delta: '-6.76 +6.57', pct: 0.91, color: '#A64B31' },
  { rank: '3', model: 'claude-sonnet-4-6', votes: '7,089', score: 1129.44, delta: '-6.55 +7.19', pct: 0.80, color: '#A64B31' },
  { rank: '3', model: 'claude-sonnet-4-6 (Thinking)', votes: '5,687', score: 1128.72, delta: '-7.09 +9.28', pct: 0.76, color: '#A64B31' },
  { rank: '3', model: 'gpt-5.2-chat-latest', votes: '9,182', score: 1127.70, delta: '-5.12 +4.15', pct: 0.71, color: '#208378' },
  { rank: '3', model: 'claude-opus-4-5-20251101 (Thinking)', votes: '4,103', score: 1126.73, delta: '-6.91 +8.44', pct: 0.64, color: '#A64B31' },
  { rank: '3', model: 'claude-opus-4-5-20251101', votes: '3,607', score: 1118.70, delta: '-7.37 +6.51', pct: 0.54, color: '#A64B31' },
  { rank: '3', model: 'gemini-3-flash', votes: '2,921', score: 1117.50, delta: '-7.40 +8.11', pct: 0.46, color: '#2A5E9E' },
] as const;

/**
 * Manages the Beat 2 volumetric spatial neural lattice + LLM tensor weight
 * matrix plane, and the Beat 4 right-to-left marquee banner plane.
 */
export function createNeuralAndMarqueeScene(
  scene: THREE.Scene
): NeuralAndMarqueeRig {
  // 1. Beat 2: Pure Black BG + Fast Counting-Down White LLM Tensor Weight Matrix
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
        const raw =
          9.9999 - ((tick * (0.45 + (c % 3) * 0.22) + seed * 10) % 19.9998);
        const formatted = (raw >= 0 ? ' ' : '') + raw.toFixed(4);
        const brightness =
          0.35 + ((r + c + Math.floor(tick * 4)) % 5) * 0.14;
        weightCtx.fillStyle = `rgba(255, 255, 255, ${brightness.toFixed(2)})`;
        weightCtx.fillText(formatted, 36 + c * 122, 82 + r * 28);
      }
    }
    weightTex.needsUpdate = true;
  };
  drawWeightMatrix(0);

  // 2. Beat 4: Giant White Right-to-Left Marquee Banner behind Left-to-Right Chrome Human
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

    marqueeCtx.font =
      '800 230px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    marqueeCtx.fillStyle = '#FFFFFF';
    marqueeCtx.textBaseline = 'middle';
    const phrase =
      'OWN YOUR INTELLIGENCE   •   PRIVATE AI   •   DAY-ONE SAFETY   ';
    const textWidth = marqueeCtx.measureText(phrase).width;
    const offsetX = 1200 - sprintProgress * (textWidth + 400);
    marqueeCtx.fillText(phrase, offsetX, 260);
    marqueeCtx.fillText(phrase, offsetX + textWidth, 260);
    marqueeTex.needsUpdate = true;
  };
  drawMarqueeBanner(0);

  const viewDir = new THREE.Vector3();

  // 3. Beat 3: 3D Background Leaderboard Video Wall (behind the chrome humanoid)
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1400;
  boardCanvas.height = 700;
  const boardCtx = boardCanvas.getContext('2d');
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.minFilter = THREE.LinearFilter;

  const boardPlaneGeo = new THREE.PlaneGeometry(20, 10);
  const boardPlaneMat = new THREE.MeshBasicMaterial({
    map: boardTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const boardPlane = new THREE.Mesh(boardPlaneGeo, boardPlaneMat);
  boardPlane.visible = false;
  scene.add(boardPlane);

  const drawLeaderboard = (growProgress: number) => {
    if (!boardCtx) return;
    boardCtx.fillStyle = '#070A12';
    boardCtx.fillRect(0, 0, 1400, 700);

    boardCtx.font = '600 14px monospace';
    boardCtx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    boardCtx.fillText('#', 48, 52);
    boardCtx.fillText('MODEL', 112, 52);
    boardCtx.fillText('VOTES', 560, 52);
    boardCtx.fillText('SCORE', 700, 52);

    boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    boardCtx.beginPath();
    boardCtx.moveTo(40, 70);
    boardCtx.lineTo(1360, 70);
    boardCtx.stroke();

    const rowHeight = 76;
    LEADERBOARD_ROWS.forEach((row, idx) => {
      const y = 84 + idx * rowHeight;
      const localT = Math.max(0, Math.min(1, growProgress * 1.45 - idx * 0.07));
      const eased = 1 - Math.pow(1 - localT, 3);

      // Rank badge
      boardCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      boardCtx.fillRect(44, y + 12, 28, 28);
      boardCtx.font = '600 14px monospace';
      boardCtx.fillStyle = 'rgba(226, 232, 240, 0.9)';
      boardCtx.fillText(row.rank, 54, y + 31);

      // Model name & votes
      boardCtx.font = '500 17px monospace';
      boardCtx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      boardCtx.fillText(row.model, 112, y + 31);

      boardCtx.font = '400 15px monospace';
      boardCtx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      boardCtx.fillText(row.votes, 560, y + 31);

      // Score readout counting up with bar growth
      const liveScore = (row.score * (0.35 + 0.65 * eased)).toFixed(2);
      boardCtx.font = '600 16px monospace';
      boardCtx.fillStyle = '#FFFFFF';
      boardCtx.fillText(liveScore, 700, y + 20);

      boardCtx.font = '400 13px monospace';
      boardCtx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      boardCtx.fillText(row.delta, 788, y + 20);

      // Bar track + growing colored bar
      const maxBarW = 640;
      boardCtx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      boardCtx.fillRect(700, y + 30, maxBarW, 18);

      boardCtx.fillStyle = row.color;
      boardCtx.fillRect(700, y + 30, maxBarW * row.pct * eased, 18);

      // Row divider
      boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      boardCtx.beginPath();
      boardCtx.moveTo(40, y + rowHeight - 8);
      boardCtx.lineTo(1360, y + rowHeight - 8);
      boardCtx.stroke();
    });

    boardTex.needsUpdate = true;
  };
  drawLeaderboard(0);

  const updateWeightMatrix = (
    timeMs: number,
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3,
    cameraPos: THREE.Vector3
  ) => {
    if (inSprintFinale) {
      weightPlane.visible = false;
      neuralGroup.visible = false;
      return;
    }

    const matrixBlend =
      u < 0.34 || u > 0.8
        ? 0
        : u < 0.44
          ? (u - 0.34) / 0.1
          : u > 0.7
            ? (0.8 - u) / 0.1
            : 1;

    weightPlaneMat.opacity = matrixBlend * 0.94;
    weightPlane.visible = matrixBlend > 0.01;
    neuralGroup.visible = matrixBlend > 0.01;
    neuralLineMat.opacity = matrixBlend * 0.24;
    neuralPtsMat.opacity = matrixBlend * 0.55;

    if (weightPlane.visible) {
      viewDir.subVectors(subjectPos, cameraPos).normalize();
      weightPlane.position.copy(subjectPos).addScaledVector(viewDir, 5.2);
      weightPlane.lookAt(cameraPos);

      neuralGroup.position.copy(subjectPos);
      neuralGroup.rotation.y = timeMs * 0.00018 + u * 2.2;
      neuralGroup.rotation.x = Math.sin(timeMs * 0.00015) * 0.12;

      if (timeMs - lastWeightDraw > 55) {
        lastWeightDraw = timeMs;
        drawWeightMatrix(timeMs * 0.008 + u * 48);
      }
    }
  };

  const updateLeaderboard = (
    u: number,
    inSprintFinale: boolean,
    subjectPos: THREE.Vector3,
    cameraPos: THREE.Vector3
  ) => {
    if (inSprintFinale) {
      boardPlane.visible = false;
      return;
    }

    const boardBlend =
      u < 0.56 || u > 0.88
        ? 0
        : u < 0.64
          ? (u - 0.56) / 0.08
          : u > 0.82
            ? (0.88 - u) / 0.06
            : 1;

    boardPlane.visible = boardBlend > 0.01;
    boardPlaneMat.opacity = boardBlend * 0.58;
    if (boardPlane.visible) {
      viewDir.subVectors(subjectPos, cameraPos).normalize();
      boardPlane.position.copy(subjectPos).addScaledVector(viewDir, 5.8);
      boardPlane.lookAt(cameraPos);
      const growProgress = Math.max(0, Math.min(1, (u - 0.56) / 0.24));
      drawLeaderboard(growProgress);
    }
  };

  const updateMarquee = (
    ms: number,
    inSprintFinale: boolean,
    cameraPos: THREE.Vector3
  ) => {
    if (!inSprintFinale) {
      marqueePlane.visible = false;
      return;
    }
    const sprintBlend =
      ms < 0.08 ? ms / 0.08 : ms > 0.92 ? (1 - ms) / 0.08 : 1;
    const runnerX = -3.4 + ms * 6.8;
    const runnerY = -0.35;
    const runnerZ = -31.8;

    marqueePlane.visible = true;
    marqueePlaneMat.opacity = sprintBlend;
    marqueePlane.position.set(runnerX * 0.18, runnerY + 0.1, runnerZ - 2.8);
    marqueePlane.lookAt(cameraPos);
    drawMarqueeBanner(ms);
  };

  const dispose = () => {
    weightPlaneGeo.dispose();
    weightPlaneMat.dispose();
    weightTex.dispose();
    neuralLineGeo.dispose();
    neuralLineMat.dispose();
    neuralPtsGeo.dispose();
    neuralPtsMat.dispose();
    marqueePlaneGeo.dispose();
    marqueePlaneMat.dispose();
    marqueeTex.dispose();
    boardPlaneGeo.dispose();
    boardPlaneMat.dispose();
    boardTex.dispose();
  };

  return { updateWeightMatrix, updateLeaderboard, updateMarquee, dispose };
}

