import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, Server, Database, ShieldCheck, CloudOff } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export type StackVariant = 'sovereign' | 'external' | 'private-ai' | 'data-engineering' | 'ai-safety';

interface SpatialGlassStackProps {
  variant: StackVariant;
  tiltDirection?: 'left' | 'right' | 'center';
}

const VARIANT_IMAGES: Partial<Record<StackVariant, string>> = {
  sovereign: '/assets/hero-sovereign-vault.jpg',
  'private-ai': '/assets/hero-sovereign-vault.jpg',
  'data-engineering': '/assets/hero-data-layers.jpg',
  'ai-safety': '/assets/hero-safety-prism.jpg',
};

export function SpatialGlassStack({ variant, tiltDirection = 'left' }: SpatialGlassStackProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const backPlaneRef = useRef<HTMLDivElement>(null);
  const frontPlaneRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const bgImage = VARIANT_IMAGES[variant];

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      if (backPlaneRef.current) {
        gsap.fromTo(
          backPlaneRef.current,
          { x: 14, y: -8 },
          {
            x: 34,
            y: -20,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top 85%',
              end: 'bottom 20%',
              scrub: 0.6,
            },
          }
        );
      }

      if (frontPlaneRef.current) {
        gsap.fromTo(
          frontPlaneRef.current,
          { x: -10, y: 6 },
          {
            x: -28,
            y: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top 85%',
              end: 'bottom 20%',
              scrub: 0.6,
            },
          }
        );
      }
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const rotationClass =
    tiltDirection === 'left'
      ? '[transform:rotateY(-16deg)_rotateX(7deg)]'
      : tiltDirection === 'right'
        ? '[transform:rotateY(16deg)_rotateX(7deg)]'
        : '[transform:rotateY(-6deg)_rotateX(5deg)]';

  return (
    <div ref={wrapRef} className="relative w-full py-6 md:py-10 [perspective:1400px] select-none">
      <div
        className={`relative mx-auto w-full max-w-[520px] aspect-[16/11] transition-transform duration-700 ease-expo [transform-style:preserve-3d] ${rotationClass}`}
      >
        {/* BACK GLASS PLANE (Z = -56px) */}
        <div
          ref={backPlaneRef}
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border border-white/15 bg-white/[0.03] [transform:translateZ(-56px)]"
        >
          <div className="absolute top-3 right-4 font-mono text-[10px] tracking-widest text-white/30">
            LAYER 03 // INFRASTRUCTURE
          </div>
          <div className="absolute bottom-3 left-4 font-mono text-[10px] tracking-widest text-white/25">
            0010 1101
          </div>
        </div>

        {/* MIDDLE MAIN ARCHITECTURE PLANE (Z = 0px) */}
        <div className="absolute inset-0 rounded-2xl border border-white/25 bg-[#080B12]/90 backdrop-blur-md p-6 md:p-7 flex flex-col justify-between shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] [transform:translateZ(0px)] overflow-hidden">
          {bgImage && (
            <img
              src={bgImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-lighten transition-opacity duration-700"
            />
          )}
          <div className="relative z-10 flex flex-col justify-between h-full">
          {/* Header bar */}
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2.5">
              {variant === 'sovereign' && <Shield className="w-4 h-4 text-emerald-verified" />}
              {variant === 'external' && <CloudOff className="w-4 h-4 text-[#A1A8B8]" />}
              {variant === 'private-ai' && <Server className="w-4 h-4 text-cobalt-light" />}
              {variant === 'data-engineering' && <Database className="w-4 h-4 text-cobalt-light" />}
              {variant === 'ai-safety' && <ShieldCheck className="w-4 h-4 text-emerald-verified" />}

              <span className="font-mono text-[11px] tracking-wider uppercase text-[#E5E7EB]">
                {variant === 'sovereign' && 'Your Infrastructure Perimeter'}
                {variant === 'external' && 'External Cloud Boundary'}
                {variant === 'private-ai' && 'Private AI // Local Execution'}
                {variant === 'data-engineering' && 'Data Engineering // Warehouse'}
                {variant === 'ai-safety' && 'AI Safety // Causal Governance'}
              </span>
            </div>

            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded border ${
                variant === 'external'
                  ? 'border-white/15 text-[#A1A8B8]'
                  : 'border-emerald-verified/40 bg-emerald-verified/10 text-emerald-verified'
              }`}
            >
              {variant === 'external' ? 'METERED' : 'CONTAINED'}
            </span>
          </div>

          {/* Inner Architectural Content */}
          <div className="my-auto py-3">
            {variant === 'sovereign' && (
              <div className="grid grid-cols-3 gap-2.5">
                {['Enterprise Data', 'Private Models', 'Orchestration'].map((item) => (
                  <div
                    key={item}
                    className="rounded-lg border border-cobalt/35 bg-black/70 px-3 py-4 text-center"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-verified mx-auto mb-2" />
                    <div className="text-xs font-medium text-[#F3F4F6]">{item}</div>
                  </div>
                ))}
              </div>
            )}

            {variant === 'external' && (
              <div className="grid grid-cols-3 gap-2.5 items-center">
                <div className="rounded-lg border border-white/10 bg-black/60 px-3 py-4 text-center text-xs text-[#A1A8B8]">
                  Sensitive Prompts
                </div>
                <div className="text-center font-mono text-[11px] text-amber-300/80">
                  leaves perimeter →
                </div>
                <div className="rounded-lg border border-white/10 bg-black/60 px-3 py-4 text-center text-xs text-[#A1A8B8]">
                  Third-Party Cloud
                </div>
              </div>
            )}

            {variant === 'private-ai' && (
              <div className="space-y-2.5">
                <div className="rounded-lg border border-cobalt/40 bg-black/75 p-3.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#F3F4F6]">On-premise model weights</span>
                  <span className="font-mono text-[11px] text-cobalt-soft">LOCAL HOST</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-white/10 bg-black/60 p-3 text-xs text-[#D1D5DB]">
                    Zero outbound egress
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/60 p-3 text-xs text-[#D1D5DB]">
                    No per-token meter
                  </div>
                </div>
              </div>
            )}

            {variant === 'data-engineering' && (
              <div className="grid grid-cols-3 gap-2.5 items-stretch">
                <div className="rounded-lg border border-white/10 bg-black/60 p-3 space-y-1.5">
                  <div className="font-mono text-[10px] text-[#788194]">RAW</div>
                  <div className="h-1.5 bg-white/15 rounded w-full" />
                  <div className="h-1.5 bg-white/10 rounded w-2/3" />
                </div>
                <div className="rounded-lg border border-cobalt/40 bg-cobalt/10 p-3 flex flex-col justify-center text-center">
                  <div className="font-mono text-[10px] text-cobalt-soft">ETL &amp; LABEL</div>
                  <div className="text-[11px] text-[#E5E7EB] mt-1">Deduplicate</div>
                </div>
                <div className="rounded-lg border border-emerald-verified/35 bg-black/70 p-3 space-y-1.5">
                  <div className="font-mono text-[10px] text-emerald-verified">WAREHOUSE</div>
                  <div className="h-1.5 bg-emerald-verified/45 rounded w-full" />
                  <div className="h-1.5 bg-emerald-verified/45 rounded w-full" />
                </div>
              </div>
            )}

            {variant === 'ai-safety' && (
              <div className="space-y-2">
                {[
                  { k: 'Causal explainability', v: 'VERIFIED' },
                  { k: 'Risk & governance controls', v: 'ACTIVE' },
                  { k: 'Auditor-ready decision log', v: 'SIGNED' },
                ].map((row) => (
                  <div
                    key={row.k}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-black/70 px-3.5 py-2.5"
                  >
                    <span className="text-xs font-medium text-[#E5E7EB]">{row.k}</span>
                    <span className="font-mono text-[10px] text-emerald-verified">{row.v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom telemetry */}
          <div className="flex items-center justify-between text-[10px] font-mono text-[#788194] pt-2 border-t border-white/[0.06]">
            <span>BOUNDARY INTEGRITY</span>
            <span>100% OWNED</span>
          </div>
          </div>
        </div>

        {/* FRONT VECTOR CONTOUR & PIPELINE WIRE OVERLAY (Z = +68px) */}
        <div
          ref={frontPlaneRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-white/30 [transform:translateZ(68px)] overflow-hidden"
        >
          <svg
            viewBox="0 0 480 330"
            className="w-full h-full opacity-75"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Precision Scale-style vector contour splines & arrowheads */}
            <path
              d="M36 90 C130 90, 160 155, 250 155 C340 155, 370 110, 446 110"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1"
            />
            <path
              d="M44 220 C145 220, 175 170, 265 170 C355 170, 385 240, 452 240"
              stroke="rgba(96,165,250,0.55)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <path
              d="M110 42 C180 82, 290 64, 380 148"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
            />

            {/* Vector triangle nodes */}
            <polygon points="150,115 158,119 150,123" stroke="white" strokeWidth="1" fill="none" />
            <polygon points="295,155 303,159 295,163" stroke="#60A5FA" strokeWidth="1" fill="none" />
            <polygon points="360,210 368,214 360,218" stroke="white" strokeWidth="1" fill="none" />

            {/* Telemetry ticks */}
            <text x="20" y="26" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono">
              1101
            </text>
            <text x="430" y="308" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono">
              0100
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

