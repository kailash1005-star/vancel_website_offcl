import * as THREE from 'three';

export interface CameraRigState {
  flight: number;
  roll: number;
  fov: number;
  marqueeSprint: number;
  portalRun: number;
}

/**
 * Cinema camera controller with damped pointer inertia, CatmullRomCurve3
 * dolly/orbital paths, and smooth lookAt interpolation.
 */
export function createCinematicCamera(aspect: number) {
  const camera = new THREE.PerspectiveCamera(56, aspect, 0.1, 120);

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

  const subjPos = new THREE.Vector3();
  const subjAhead = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const smoothLook = new THREE.Vector3(0, 0, 0);
  let lookInitialized = false;

  const update = (
    state: CameraRigState,
    pointerX: number,
    pointerY: number
  ) => {
    const u = Math.max(0, Math.min(1, state.flight));
    const ms = Math.max(0, Math.min(1, state.marqueeSprint));
    const pr = Math.max(0, Math.min(1, state.portalRun));
    subjectCurve.getPointAt(u, subjPos);
    subjectCurve.getPointAt(Math.min(1, u + 0.025), subjAhead);
    cameraCurve.getPointAt(u, camPos);

    if (pr > 0.001) {
      // Camera pans around behind/beside the robot as he runs toward the white screen
      const runnerX = 3.4 + pr * 5.6;
      const runnerY = -0.35;
      const runnerZ = -31.8;
      const startCamX = 3.4 * 0.18;
      const startCamZ = runnerZ + 5.4;
      const endCamX = runnerX - 2.6;
      const endCamZ = runnerZ + 0.65;

      camera.position.set(
        THREE.MathUtils.lerp(startCamX, endCamX, pr) + pointerX * 0.18,
        runnerY + 0.15 - pointerY * 0.12,
        THREE.MathUtils.lerp(startCamZ, endCamZ, pr)
      );
      lookTarget.set(runnerX + 2.2 * pr, runnerY + 0.15, runnerZ);
    } else if (ms > 0.001) {
      const runnerX = -3.4 + ms * 6.8;
      const runnerY = -0.35;
      const runnerZ = -31.8;
      camera.position.set(
        runnerX * 0.18 + pointerX * 0.3,
        runnerY + 0.15 - pointerY * 0.2,
        runnerZ + 5.4
      );
      lookTarget.set(runnerX * 0.18, runnerY + 0.15, runnerZ);
    } else {
      camera.position.set(
        camPos.x + pointerX * 0.42,
        camPos.y - pointerY * 0.32,
        camPos.z
      );
      lookTarget.set(subjPos.x - 0.35, subjPos.y + 0.15, subjPos.z);
    }

    if (!lookInitialized) {
      smoothLook.copy(lookTarget);
      lookInitialized = true;
    } else {
      smoothLook.lerp(lookTarget, 0.16);
    }

    if (Math.abs(camera.fov - state.fov) > 0.05) {
      camera.fov = state.fov;
      camera.updateProjectionMatrix();
    }

    camera.lookAt(smoothLook);
    camera.rotateZ(state.roll);

    return { u, ms, pr, subjPos, subjAhead };
  };

  return { camera, update };
}

