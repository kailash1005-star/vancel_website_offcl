import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { MARK_OUTLINE } from './markOutline';
import { playOnIntroClock } from './clock';

/*
 * The Vancel mark as a 3D object in its own navy. It comes in from the left
 * edge spinning flat about its hub like a fidget spinner, slows smoothly as it
 * reaches the centre and locks into its slot with a small pulse and a ring of
 * light; then it floats and leans toward the
 * pointer. The canvas covers the whole intro; the mark fills `slotRef`, an
 * empty box in the page layout, so the DOM decides where it lands.
 */

/** Seconds from mount: the roll starts, then locks. */
export const MARK_ENTER = 0.35;
export const MARK_ROLL = 3.6;
/** Full turns, spun flat like a fidget spinner, on the way in. */
const TURNS = 3;
/**
 * The spinner's axis: the point between the three lobes (circle fits of the
 * traced outline put them ~120deg apart around it), in mark units.
 */
const HUB_Y = 0.183;
export const MARK_LOCK = MARK_ENTER + MARK_ROLL;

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
      clearcoat: 0.25,
      clearcoatRoughness: 0.3,
      emissive: 0x264d98,
      emissiveIntensity: 0,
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

    // pivot (position, scale, lean) > spinner (turns about the hub) > mark
    const spinner = new THREE.Group();
    spinner.position.y = HUB_Y;
    mark.position.y = -HUB_Y;
    spinner.add(mark);
    const pivot = new THREE.Group();
    pivot.add(ring, spinner);
    scene.add(pivot);

    // Animated state, relative to the slot: fly 1 = one screen to the left.
    // rz counts down: clockwise, as if rolling in from the left. rx tilts the face
    // back a little while it spins so its depth shows, then levels out.
    const s = { fly: still ? 0 : 1, rz: still ? 0 : Math.PI * 2 * TURNS, rx: still ? 0 : -0.42, pulse: 0, ring: 0, float: 0 };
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
      pivot.rotation.set(s.rx + tilt.y, tilt.x, 0);
      spinner.rotation.z = s.rz;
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
      // Spins flat about its hub the whole way in, slowing smoothly to rest upright.
      tl.to(s, { fly: 0, duration: MARK_ROLL, ease: 'power2.out' }, MARK_ENTER)
        .to(s, { rz: 0, duration: MARK_ROLL, ease: 'power2.out' }, MARK_ENTER)
        .to(s, { rx: 0, duration: MARK_ROLL * 0.75, ease: 'sine.inOut' }, MARK_ENTER + MARK_ROLL * 0.25)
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
