import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { MARK_OUTLINE } from './markOutline';
import { playOnIntroClock } from './clock';
import { renderPixelRatio } from '../../lib/renderQuality';

/*
 * The Vancel mark as a 3D object in its own navy. It comes in from the left
 * edge spinning flat about its hub like a fidget spinner, slows smoothly as it
 * reaches the centre and locks into its slot with a small pulse and a ring of
 * light; then it floats and leans toward the
 * pointer. The canvas covers the whole intro; the mark fills `slotRef`, an
 * empty box in the page layout, so the DOM decides where it lands.
 */

/*
 * Timing, in seconds from mount (after the motion of the supplied
 * VANCEL LOGO ANIMATION reference): it spins in from the left like a fidget
 * spinner, fast at first with blurred lobes and a bearing at its hub; reaches
 * the centre still spinning and winds down there; the bearing sinks away; the
 * mark swivels in 3D, showing its thickness, and settles facing front; then
 * the name rises.
 */
export const MARK_ENTER = 0;
/** Travel in from the left. */
const TRAVEL = 2.2;
/** Spin, from entry until it stops (outlasts the travel: it winds down in place). */
const SPIN = 3.5;
/** The 3D swivel after the spin stops. */
const SWIVEL = 1.5;
/** Full turns on the way in. */
const TURNS = 6;
/** Blur trail copies behind the lobes while spinning fast. */
const GHOSTS = 7;
/**
 * The spinner's axis: the point between the three lobes (circle fits of the
 * traced outline put them ~120deg apart around it), in mark units.
 */
const HUB_Y = 0.183;
/** When the travelling mark reaches the centre (it keeps spinning there). */
export const MARK_ARRIVE = MARK_ENTER + TRAVEL;
/** When the mark has settled: the name starts here. */
export const MARK_LOCK = MARK_ENTER + SPIN + SWIVEL * 0.7;

const FOV = 30;
const CAM_Z = 8;

function buildGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(MARK_OUTLINE[0], MARK_OUTLINE[1]);
  for (let i = 2; i < MARK_OUTLINE.length; i += 2) shape.lineTo(MARK_OUTLINE[i], MARK_OUTLINE[i + 1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    curveSegments: 1,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.075,
    // Keep the silhouette the size of the flat mark: bevel inward.
    bevelOffset: -0.075,
    bevelSegments: 14,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function LogoMark3D({
  slotRef,
  still,
  className,
}: {
  slotRef: RefObject<HTMLElement | null>;
  /** Reduced motion: show the settled mark, no roll. */
  still?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(renderPixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral keeps the brand blue saturated (ACES washes it toward lilac).
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.22;

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, CAM_Z);

    // Soft front light keeps the navy true; cool rims lift the edges off the dark page.
    // Raking from the top left: the face shades light to dark like the logo.
    const key = new THREE.DirectionalLight(0xa9c3ff, 2.3);
    key.position.set(-5, 6, 3.5);
    const rimL = new THREE.DirectionalLight(0x7fa8ff, 1.6);
    rimL.position.set(-6, 2, -3);
    const rimR = new THREE.DirectionalLight(0x9fbcff, 1.1);
    rimR.position.set(6, -2, -2);
    scene.add(key, rimL, rimR, new THREE.AmbientLight(0x1f46b0, 0.55));

    const geo = buildGeometry();
    const mat = new THREE.MeshPhysicalMaterial({
      // The logo's own navy (vancel-mark-exact.png: avg #143167, highlights #264d98).
      color: 0x143167,
      metalness: 0.1,
      roughness: 0.42,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      emissive: 0x264d98,
      emissiveIntensity: 0,
      // Opaque at rest; thins slightly while the blur trail shows.
      transparent: true,
    });
    const mark = new THREE.Mesh(geo, mat);

    // Ring of light sent out when the mark locks in.
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.025, 160), ringMat);
    ring.position.z = -0.3;

    // pivot (position, scale, lean, swivel) > spinner (turns about the hub) > mark
    const spinner = new THREE.Group();
    spinner.position.y = HUB_Y;
    mark.position.y = -HUB_Y;
    spinner.add(mark);

    // The bearing at the hub, as on a fidget spinner: a steel race around a dark cap.
    geo.computeBoundingBox();
    const front = geo.boundingBox?.max.z ?? 0.23;
    const bearing = new THREE.Group();
    const raceMat = new THREE.MeshPhysicalMaterial({ color: 0xc7d2e4, metalness: 1, roughness: 0.22, transparent: true });
    const capMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1733, metalness: 0.4, roughness: 0.35, transparent: true });
    const race = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 20, 72), raceMat);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.15, 64), capMat);
    race.position.z = front + 0.005;
    cap.position.z = front + 0.002;
    bearing.add(cap, race);
    spinner.add(bearing);

    // Motion blur: faded copies trailing the mark, spread by its spin speed.
    const ghostMats: THREE.MeshPhysicalMaterial[] = [];
    const ghosts = Array.from({ length: GHOSTS }, (_, k) => {
      const m = mat.clone();
      m.transparent = true;
      m.depthWrite = false;
      ghostMats.push(m);
      const g = new THREE.Group();
      g.position.y = HUB_Y;
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.y = -HUB_Y;
      mesh.renderOrder = 1 + k;
      g.add(mesh);
      g.visible = false;
      return g;
    });

    const pivot = new THREE.Group();
    pivot.add(ring, spinner, ...ghosts);
    scene.add(pivot);

    // Animated state, relative to the slot: fly 1 = one screen to the left.
    // rz counts down: clockwise, as if rolling in from the left. ry/rx: the swivel.
    const s = { fly: still ? 0 : 1, rz: still ? 0 : Math.PI * 2 * TURNS, ry: 0, rx: 0, hub: still ? 0 : 1, pulse: 0, ring: 0, float: 0 };
    let lastRz = s.rz;
    let lastT = 0;
    let speed = 0;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };

    let W = 1;
    let Hh = 1;
    let target = { x: 0, y: 0, scale: 1, halfW: 1 };

    const measure = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(1, r.width);
      Hh = Math.max(1, r.height);
      renderer.setSize(W, Hh, false);
      renderer.domElement.style.width = `${W}px`;
      renderer.domElement.style.height = `${Hh}px`;
      camera.aspect = W / Hh;
      camera.updateProjectionMatrix();
      const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
      const wpp = (2 * halfH) / Hh;
      const slot = slotRef.current?.getBoundingClientRect();
      if (slot && slot.width > 0) {
        const cx = slot.left + slot.width / 2 - r.left;
        const cy = slot.top + slot.height / 2 - r.top;
        target = { x: (cx - W / 2) * wpp, y: -(cy - Hh / 2) * wpp, scale: (slot.width * wpp) / 2, halfW: halfH * camera.aspect };
      } else {
        target = { x: 0, y: 0, scale: 0.6, halfW: halfH * camera.aspect };
      }
    };

    const render = (time: number) => {
      tilt.x += (tilt.tx - tilt.x) * 0.06;
      tilt.y += (tilt.ty - tilt.y) * 0.06;
      const t = time / 1000;
      const bob = s.float * Math.sin(t * 1.1) * 0.035 * target.scale;
      pivot.position.set(target.x - s.fly * (target.halfW * 2 + 2.4 * target.scale), target.y + bob, 0);
      pivot.scale.setScalar(target.scale * (1 + s.pulse * 0.07));
      pivot.rotation.set(s.rx + tilt.y, s.ry + tilt.x, 0);
      spinner.rotation.z = s.rz;

      // Spin speed (rad/s), smoothed, drives the blur trail.
      const dt = lastT ? Math.max(1e-3, t - lastT) : 1 / 60;
      speed += (Math.abs(lastRz - s.rz) / dt - speed) * 0.35;
      lastRz = s.rz;
      lastT = t;
      const span = Math.min(speed * 0.04, 1.3);
      const blur = THREE.MathUtils.clamp((span - 0.06) / 0.25, 0, 1);
      ghosts.forEach((g, k) => {
        g.visible = blur > 0;
        g.rotation.z = s.rz + (span * (k + 1)) / GHOSTS;
        ghostMats[k].opacity = blur * 0.42 * (1 - k / GHOSTS);
      });
      // Solid core thins a little while the lobes smear.
      mat.opacity = 1 - blur * 0.3;

      bearing.visible = s.hub > 0.01;
      bearing.scale.setScalar(0.4 + s.hub * 0.6);
      raceMat.opacity = s.hub;
      capMat.opacity = s.hub;
      mat.emissiveIntensity = s.pulse * 0.45;
      ring.scale.setScalar(1.05 + s.ring * 1.4);
      ringMat.opacity = s.ring > 0 && s.ring < 1 ? (1 - s.ring) * 0.85 : 0;
      renderer.render(scene, camera);
    };

    let raf = 0;
    let visible = true;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      render(time);
    };

    const tl = gsap.timeline({ paused: true });
    if (!still) {
      const stop = MARK_ENTER + SPIN;
      tl.to(s, { fly: 0, duration: TRAVEL, ease: 'power2.out' }, MARK_ENTER)
        // Fast at first, a long smooth wind-down, stopping upright.
        .to(s, { rz: 0, duration: SPIN, ease: 'power3.out' }, MARK_ENTER)
        // The bearing sinks away as it stops.
        .to(s, { hub: 0, duration: 0.6, ease: 'power2.in' }, stop - 0.55)
        // A damped 3D swivel shows its thickness, then it faces front.
        .to(s, {
          keyframes: [
            { ry: 0.85, rx: -0.12, duration: SWIVEL * 0.32, ease: 'sine.out' },
            { ry: -0.42, rx: 0.07, duration: SWIVEL * 0.3, ease: 'sine.inOut' },
            { ry: 0.14, rx: -0.02, duration: SWIVEL * 0.2, ease: 'sine.inOut' },
            { ry: 0, rx: 0, duration: SWIVEL * 0.18, ease: 'sine.out' },
          ],
        }, stop - 0.2)
        // Lock: a short pulse and a ring of light.
        .to(s, { pulse: 1, duration: 0.14, ease: 'power2.out' }, MARK_LOCK - 0.08)
        .to(s, { pulse: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' }, MARK_LOCK + 0.06)
        .fromTo(s, { ring: 0 }, { ring: 1, duration: 1.3, ease: 'expo.out' }, MARK_LOCK - 0.05)
        .to(s, { float: 1, duration: 1.2, ease: 'sine.inOut' }, MARK_LOCK + 0.4);
    }
    const detach = still ? () => {} : playOnIntroClock(tl);

    const onPointer = (e: PointerEvent) => {
      if (still) return;
      tilt.tx = (e.clientX / window.innerWidth - 0.5) * 0.5;
      tilt.ty = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };

    measure();
    render(0);
    if (!still) raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      measure();
      if (still) render(0);
    });
    ro.observe(host);
    if (slotRef.current) ro.observe(slotRef.current);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    window.addEventListener('pointermove', onPointer, { passive: true });
    // Webfonts can move the slot after first layout.
    document.fonts?.ready.then(() => measure());

    return () => {
      cancelAnimationFrame(raf);
      detach();
      tl.kill();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      geo.dispose();
      mat.dispose();
      ghostMats.forEach((m) => m.dispose());
      race.geometry.dispose();
      cap.geometry.dispose();
      raceMat.dispose();
      capMat.dispose();
      ring.geometry.dispose();
      ringMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [slotRef, still]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
