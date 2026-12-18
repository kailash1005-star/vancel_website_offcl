import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SovereignCoreFallback } from './SovereignCoreFallback';

function checkWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export function SovereignCoreCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [webglAvailable] = useState(checkWebGLAvailable);

  useEffect(() => {
    if (reducedMotion || !webglAvailable) return;
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Outer Sovereign Perimeter Boundary (Icosahedron wireframe)
    const outerGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.28,
    });
    const outerWireframe = new THREE.LineSegments(outerEdges, outerMat);
    rootGroup.add(outerWireframe);

    // Subtle protective boundary shell
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x1e3a8a,
      transparent: true,
      opacity: 0.045,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const shellMesh = new THREE.Mesh(outerGeo, shellMat);
    rootGroup.add(shellMesh);

    // 2. Internal Orchestration Rings
    const ringGeo = new THREE.TorusGeometry(1.52, 0.008, 8, 96);
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0xf3f4f6,
      transparent: true,
      opacity: 0.22,
    });
    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.42,
    });

    const ringA = new THREE.Mesh(ringGeo, ringMatA);
    ringA.rotation.x = Math.PI * 0.36;
    ringA.rotation.y = Math.PI * 0.14;
    rootGroup.add(ringA);

    const ringB = new THREE.Mesh(ringGeo, ringMatB);
    ringB.rotation.x = -Math.PI * 0.32;
    ringB.rotation.y = -Math.PI * 0.22;
    rootGroup.add(ringB);

    // 3. Central Intelligence Core (Octahedral lattice + inner core)
    const coreGeo = new THREE.OctahedronGeometry(0.74, 1);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    const coreWire = new THREE.LineSegments(
      coreEdges,
      new THREE.LineBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.72,
      })
    );
    rootGroup.add(coreWire);

    const innerSolidGeo = new THREE.OctahedronGeometry(0.38, 0);
    const innerSolidMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.85,
    });
    const innerCore = new THREE.Mesh(innerSolidGeo, innerSolidMat);
    rootGroup.add(innerCore);

    // 4. Contained Data Nodes orbiting strictly inside the perimeter (r <= 1.72)
    const nodeCount = 140;
    const positions = new Float32Array(nodeCount * 3);
    const nodeAngles = new Float32Array(nodeCount);
    const nodeRadii = new Float32Array(nodeCount);
    const nodeHeights = new Float32Array(nodeCount);
    const nodeSpeeds = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      const r = 0.85 + Math.random() * 0.82;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.35;
      nodeRadii[i] = r;
      nodeAngles[i] = theta;
      nodeHeights[i] = y;
      nodeSpeeds[i] = (0.12 + Math.random() * 0.22) * (i % 2 === 0 ? 1 : -1);

      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.032,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
    });
    const dataPoints = new THREE.Points(pointsGeo, pointsMat);
    rootGroup.add(dataPoints);

    // Pointer parallax state
    const targetRot = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRot.y = nx * 0.22;
      targetRot.x = ny * 0.16;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Visibility pause when off-screen
    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      outerWireframe.rotation.y += dt * 0.07;
      outerWireframe.rotation.x += dt * 0.03;

      ringA.rotation.z += dt * 0.18;
      ringB.rotation.z -= dt * 0.14;

      coreWire.rotation.y -= dt * 0.24;
      innerCore.rotation.y += dt * 0.35;
      innerCore.rotation.x += dt * 0.18;

      const posAttr = pointsGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < nodeCount; i++) {
        nodeAngles[i] += dt * nodeSpeeds[i];
        const a = nodeAngles[i];
        const r = nodeRadii[i];
        posAttr.setXYZ(i, Math.cos(a) * r, nodeHeights[i], Math.sin(a) * r);
      }
      posAttr.needsUpdate = true;

      // Smooth pointer follow
      rootGroup.rotation.y += (targetRot.y - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetRot.x - rootGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      outerGeo.dispose();
      outerEdges.dispose();
      outerMat.dispose();
      shellMat.dispose();
      ringGeo.dispose();
      ringMatA.dispose();
      ringMatB.dispose();
      coreGeo.dispose();
      coreEdges.dispose();
      innerSolidGeo.dispose();
      innerSolidMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, webglAvailable]);

  if (reducedMotion || !webglAvailable) {
    return <SovereignCoreFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[340px] md:min-h-[460px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D visualization of Vancel's private AI infrastructure perimeter"
    />
  );
}

