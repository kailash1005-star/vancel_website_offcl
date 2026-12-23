import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { CLOSING_CTA_COPY } from '../content/homepage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MagneticButton } from './MagneticButton';
import { renderPixelRatio } from '../lib/renderQuality';

gsap.registerPlugin(ScrollTrigger);

export function ClosingCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // The 3D particle field is created only when the section is about to come into view, so its
  // set-up never competes with the intro at page load.
  const [fieldNear, setFieldNear] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFieldNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '120% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        { clipPath: 'inset(10% 4% 0% 4% round 32px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 25%',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.cta-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Subtle Three.js converging particle field (pauses when offscreen)
  useEffect(() => {
    if (reducedMotion || !fieldNear || !sectionRef.current || !canvasHostRef.current) return;
    const host = canvasHostRef.current;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || 560;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(renderPixelRatio(), 1.5));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 40);
    camera.position.z = 7;

    const count = 340;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 5.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.4;
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75;
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.045,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let inView = false;
    let raf = 0;

    const loop = (t: number) => {
      if (!inView) {
        raf = 0;
        return;
      }
      points.rotation.y = t * 0.00008;
      points.rotation.x = Math.sin(t * 0.00006) * 0.1;
      renderer?.render(scene, camera);
      raf = window.requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView && !raf) raf = window.requestAnimationFrame(loop);
      },
      { threshold: 0.05 }
    );
    observer.observe(sectionRef.current);

    const onResize = () => {
      if (!renderer || !host) return;
      const nw = host.clientWidth || window.innerWidth;
      const nh = host.clientHeight || 560;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      if (raf) window.cancelAnimationFrame(raf);
      geo.dispose();
      mat.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, fieldNear]);

  return (
    <section
      id="cta"
      ref={sectionRef}
      className="py-32 md:py-44 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.22),transparent_62%),linear-gradient(180deg,#0F172A_0%,#172554_100%)] bg-arch-grid relative overflow-hidden"
    >
      {/* Three.js subtle orbital particle atmosphere */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Concentric architectural perimeter glow */}
      <div
        data-parallax="-28"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.14),transparent_60%)]"
      />

      <div data-parallax="14" className="relative z-10 max-w-site mx-auto px-6 md:px-10 text-center flex flex-col items-center">
        <h2 className="cta-reveal font-display font-semibold tracking-[-0.035em] text-[#F3F4F6] text-[clamp(2.25rem,4.5vw,3.9rem)] leading-[1.06] max-w-[20ch]">
          {CLOSING_CTA_COPY.heading}
        </h2>

        <p className="cta-reveal mt-6 text-base md:text-lg leading-[1.65] text-[#A1A8B8] max-w-[54ch]">
          {CLOSING_CTA_COPY.body}
        </p>

        <div className="cta-reveal mt-10">
          <MagneticButton>
            <a
              href="/contact"
              className="inline-flex items-center gap-2.5 rounded-md bg-cobalt px-7 py-4 text-base font-medium text-white transition-all duration-300 hover:bg-cobalt-light shadow-[0_12px_32px_-8px_rgba(37,99,235,0.55)]"
            >
              <span>{CLOSING_CTA_COPY.button}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

