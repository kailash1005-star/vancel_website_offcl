import * as THREE from 'three';

export interface ParticleSimulationSystem {
  points: THREE.Points;
  update: (
    timeSec: number,
    subjectPos: THREE.Vector3,
    disintegrate: number,
    transitionT: number,
    wake: number
  ) => void;
  dispose: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDisintegrate;
  uniform float uTransition;
  uniform float uPixelRatio;

  attribute vec3 aSeed;
  attribute float aPhase;

  varying float vAlpha;
  varying float vPlatinum;

  void main() {
    // Anatomical cylindrical-humanoid envelope around subject origin
    vec3 bodyPos = position;

    // Progressive disintegration wave moving up and outward from torso
    float wave = smoothstep(0.0, 1.0, clamp((uDisintegrate - aPhase * 0.55) / 0.45, 0.0, 1.0));
    vec3 drift = vec3(
      sin(uTime * 0.8 + aSeed.x * 12.0) * 1.4,
      cos(uTime * 0.65 + aSeed.y * 10.0) * 1.1 + 0.8,
      aSeed.z * 6.5 + 2.5
    );

    vec3 pos = mix(bodyPos, bodyPos + drift * (0.4 + uTransition * 1.6), wave);

    // Subtle ambient drift before disintegration
    pos.x += sin(uTime * 0.5 + aSeed.y * 6.28) * 0.06;
    pos.y += cos(uTime * 0.45 + aSeed.x * 6.28) * 0.05;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(14.0, 26.0, wave);
    gl_PointSize = (baseSize * uPixelRatio) / max(1.0, -mvPosition.z);

    vAlpha = mix(0.22, 0.82, wave) * (1.0 - smoothstep(0.85, 1.0, uTransition));
    vPlatinum = uTransition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vPlatinum;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float soft = smoothstep(0.5, 0.05, d);
    vec3 chromeSilver = vec3(0.78, 0.84, 0.92);
    vec3 platinumWhite = vec3(0.96, 0.97, 0.99);
    vec3 col = mix(chromeSilver, platinumWhite, vPlatinum);

    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

/**
 * GPU-driven GLSL particle system forming an anatomical envelope around
 * the humanoid and disintegrating into reflective particles toward the Hero.
 */
export function createParticleSimulation(
  scene: THREE.Scene,
  isMobile: boolean,
  pixelRatio: number
): ParticleSimulationSystem {
  const count = isMobile ? 650 : 1500;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const h = (i / count) * 2.6 - 1.25;
    const ang = i * 2.39996;
    const rad = h > 0.8 ? 0.16 : h > 0.1 ? 0.34 : 0.24;

    positions[i3] = Math.cos(ang) * rad * (0.7 + ((i * 17) % 100) / 140);
    positions[i3 + 1] = h;
    positions[i3 + 2] = Math.sin(ang) * rad * 0.7;

    seeds[i3] = ((i * 37) % 100) / 100 - 0.5;
    seeds[i3 + 1] = ((i * 73) % 100) / 100 - 0.5;
    seeds[i3 + 2] = ((i * 19) % 100) / 100;
    phases[i] = i / count;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uDisintegrate: { value: 0 },
      uTransition: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const update = (
    timeSec: number,
    subjectPos: THREE.Vector3,
    disintegrate: number,
    transitionT: number,
    wake: number
  ) => {
    points.position.copy(subjectPos);
    points.visible = wake > 0.05;
    mat.uniforms.uTime.value = timeSec;
    mat.uniforms.uDisintegrate.value = disintegrate;
    mat.uniforms.uTransition.value = transitionT;
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
  };

  return { points, update, dispose };
}

