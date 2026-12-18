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
  const rigRef = useRef<HTMLDivElement>(null);
  const backPlaneRef = useRef<HTMLDivElement>(null);
  const midFrameRef = useRef<HTMLDivElement>(null);
  const frontPlaneRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const bgImage = VARIANT_IMAGES[variant];

  const baseRotY = tiltDirection === 'left' ? -18 : tiltDirection === 'right' ? 18 : -6;
  const baseRotX = tiltDirection === 'center' ? 6 : 8;

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !rigRef.current) return;
    const wrap = wrapRef.current;
    const rig = rigRef.current;

    const rotYTo = gsap.quickTo(rig, 'rotateY', { duration: 0.75, ease: 'power3.out' });
    const rotXTo = gsap.quickTo(rig, 'rotateX', { duration: 0.75, ease: 'power3.out' });
    const shadowXTo = floorShadowRef.current
      ? gsap.quickTo(floorShadowRef.current, 'x', { duration: 0.85, ease: 'power3.out' })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      rotYTo(baseRotY + nx * 16);
      rotXTo(baseRotX - ny * 12);
      shadowXTo?.(-nx * 24);

      if (sheenRef.current) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        sheenRef.current.style.background = `radial-gradient(360px circle at ${px}% ${py}%, rgba(255,255,255,0.09), rgba(59,130,246,0.05) 35%, transparent 65%)`;
      }
    };

    const onPointerLeave = () => {
      rotYTo(baseRotY);
      rotXTo(baseRotX);
      shadowXTo?.(0);
      if (sheenRef.current) {
        sheenRef.current.style.background =
          'radial-gradient(360px circle at 24% 18%, rgba(255,255,255,0.07), rgba(59,130,246,0.04) 35%, transparent 65%)';
      }
    };

    wrap.addEventListener('pointermove', onPointerMove, { passive: true });
    wrap.addEventListener('pointerleave', onPointerLeave);

    const ctx = gsap.context(() => {
      gsap.set(rig, { rotateY: baseRotY, rotateX: baseRotX });

      if (backPlaneRef.current) {
        gsap.fromTo(
          backPlaneRef.current,
          { x: 18, y: -12 },
          {
            x: 42,
            y: -26,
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

      if (midFrameRef.current) {
        gsap.fromTo(
          midFrameRef.current,
          { x: 8, y: -6 },
          {
            x: 20,
            y: -12,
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
          { x: -12, y: 8 },
          {
            x: -32,
            y: 18,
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

    return () => {
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      ctx.revert();
    };
  }, [reducedMotion, baseRotY, baseRotX]);

  return (
    <div ref={wrapRef} className="relative w-full py-10 md:py-14 [perspective:1500px] select-none">
      {/* Realistic multi-stage studio floor shadow + subtle cobalt caustic */}
      <div
        ref={floorShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-[82%] max-w-[460px] h-14 will-change-transform"
      >
        <div className="absolute inset-0 rounded-full bg-slate-900/30 blur-2xl" />
        <div className="absolute inset-x-10 inset-y-2 rounded-full bg-slate-950/35 blur-xl" />
        <div
          className={`absolute inset-x-16 top-3 bottom-1 rounded-full blur-2xl ${
            variant === 'external' ? 'bg-amber-500/15' : 'bg-cobalt/25'
          }`}
        />
      </div>

      <div
        ref={rigRef}
        style={{ transform: `rotateY(${baseRotY}deg) rotateX(${baseRotX}deg)` }}
        className="relative mx-auto w-full max-w-[520px] aspect-[16/11] [transform-style:preserve-3d] will-change-transform"
      >
        {/* LAYER -2: DEEP SMOKED BACK SLAB (Z = -78px) */}
        <div
          ref={backPlaneRef}
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border border-slate-700/80 bg-[#0F172A]/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_25px_50px_-15px_rgba(15,23,42,0.5)] [transform:translateZ(-78px)]"
        >
          <div className="absolute top-3.5 right-4 font-mono text-[10px] tracking-widest text-slate-400/75">
            LAYER 03 // INFRASTRUCTURE
          </div>
          <div className="absolute bottom-3.5 left-4 font-mono text-[10px] tracking-widest text-slate-400/60">
            0010 1101
          </div>
        </div>

        {/* LAYER -1: INTERMEDIATE SMOKED GLASS FRAME (Z = -38px) */}
        <div
          ref={midFrameRef}
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border border-white/25 bg-[#0B1220]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] [transform:translateZ(-38px)]"
        />

        {/* LAYER 0: MAIN OBSIDIAN GLASS ARCHITECTURE PLANE (Z = 0px) */}
        <div className="absolute inset-0 rounded-2xl border-t border-l border-white/40 border-r border-b border-white/15 bg-[#060911]/95 p-6 md:p-7 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_35px_85px_-20px_rgba(15,23,42,0.72)] [transform:translateZ(0px)] [transform-style:preserve-3d] overflow-hidden">
          {bgImage && (
            <img
              src={bgImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22 contrast-110 transition-opacity duration-700"
            />
          )}

          {/* Dynamic studio specular lighting sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(360px circle at 24% 18%, rgba(255,255,255,0.07), rgba(59,130,246,0.04) 35%, transparent 65%)',
            }}
            className="pointer-events-none absolute inset-0 z-[1] transition-[background] duration-300"
          />

          <div className="relative z-10 flex flex-col justify-between h-full [transform-style:preserve-3d]">
          {/* Header bar */}
          <div className="flex items-center justify-between border-b border-white/[0.12] pb-3.5">
            <div className="flex items-center gap-2.5">
              {variant === 'sovereign' && <Shield className="w-4 h-4 text-emerald-verified" />}
              {variant === 'external' && <CloudOff className="w-4 h-4 text-[#A1A8B8]" />}
              {variant === 'private-ai' && <Server className="w-4 h-4 text-cobalt-light" />}
              {variant === 'data-engineering' && <Database className="w-4 h-4 text-cobalt-light" />}
              {variant === 'ai-safety' && <ShieldCheck className="w-4 h-4 text-emerald-verified" />}

              <span className="font-mono text-[11px] tracking-wider uppercase text-[#F1F5F9]">
                {variant === 'sovereign' && 'Your Infrastructure Perimeter'}
                {variant === 'external' && 'External Cloud Boundary'}
                {variant === 'private-ai' && 'Private AI // Local Execution'}
                {variant === 'data-engineering' && 'Data Engineering // Warehouse'}
                {variant === 'ai-safety' && 'AI Safety // Causal Governance'}
              </span>
            </div>

            <span
              className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
                variant === 'external'
                  ? 'border-white/20 bg-white/[0.06] text-[#CBD5E1]'
                  : 'border-emerald-verified/45 bg-emerald-verified/15 text-emerald-verified'
              }`}
            >
              {variant === 'external' ? 'METERED' : 'CONTAINED'}
            </span>
          </div>

          {/* Inner Elevated 3D Architectural Pods (Z = +26px) */}
          <div className="my-auto py-3 [transform:translateZ(26px)] [transform-style:preserve-3d]">
            {variant === 'sovereign' && (
              <div className="grid grid-cols-3 gap-3">
                {['Enterprise Data', 'Private Models', 'Orchestration'].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-cobalt/40 border-t-white/25 bg-[#0D1424]/92 px-3 py-4 text-center shadow-[0_14px_28px_-10px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.18)]"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-verified mx-auto mb-2 shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
                    <div className="text-xs font-medium text-[#F8FAFC]">{item}</div>
                  </div>
                ))}
              </div>
            )}

            {variant === 'external' && (
              <div className="grid grid-cols-3 gap-2.5 items-center">
                <div className="rounded-xl border border-white/15 border-t-white/25 bg-[#0D1424]/92 px-3 py-4 text-center text-xs text-[#E2E8F0] shadow-[0_12px_24px_-8px_rgba(0,0,0,0.75)]">
                  Sensitive Prompts
                </div>
                <div className="text-center font-mono text-[11px] text-amber-300/95">
                  leaves perimeter →
                </div>
                <div className="rounded-xl border border-white/15 border-t-white/25 bg-[#0D1424]/92 px-3 py-4 text-center text-xs text-[#E2E8F0] shadow-[0_12px_24px_-8px_rgba(0,0,0,0.75)]">
                  Third-Party Cloud
                </div>
              </div>
            )}

            {variant === 'private-ai' && (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-cobalt/45 border-t-white/25 bg-[#0D1424]/92 p-3.5 flex items-center justify-between shadow-[0_14px_28px_-10px_rgba(0,0,0,0.75)]">
                  <span className="text-xs font-medium text-[#F3F4F6]">On-premise model weights</span>
                  <span className="font-mono text-[11px] text-cobalt-soft">LOCAL HOST</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/15 bg-[#0D1424]/92 p-3 text-xs text-[#E2E8F0]">
                    Zero outbound egress
                  </div>
                  <div className="rounded-xl border border-white/15 bg-[#0D1424]/92 p-3 text-xs text-[#E2E8F0]">
                    No per-token meter
                  </div>
                </div>
              </div>
            )}

            {variant === 'data-engineering' && (
              <div className="grid grid-cols-3 gap-2.5 items-stretch">
                <div className="rounded-xl border border-white/15 bg-[#0D1424]/92 p-3 space-y-1.5">
                  <div className="font-mono text-[10px] text-[#94A3B8]">RAW</div>
                  <div className="h-1.5 bg-white/20 rounded w-full" />
                  <div className="h-1.5 bg-white/15 rounded w-2/3" />
                </div>
                <div className="rounded-xl border border-cobalt/45 bg-cobalt/15 p-3 flex flex-col justify-center text-center">
                  <div className="font-mono text-[10px] text-cobalt-soft">ETL &amp; LABEL</div>
                  <div className="text-[11px] text-[#F1F5F9] mt-1">Deduplicate</div>
                </div>
                <div className="rounded-xl border border-emerald-verified/40 bg-[#0D1424]/92 p-3 space-y-1.5">
                  <div className="font-mono text-[10px] text-emerald-verified">WAREHOUSE</div>
                  <div className="h-1.5 bg-emerald-verified/50 rounded w-full" />
                  <div className="h-1.5 bg-emerald-verified/50 rounded w-full" />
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
                    className="flex items-center justify-between rounded-xl border border-white/15 bg-[#0D1424]/92 px-3.5 py-2.5"
                  >
                    <span className="text-xs font-medium text-[#F1F5F9]">{row.k}</span>
                    <span className="font-mono text-[10px] text-emerald-verified">{row.v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom telemetry */}
          <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] pt-2 border-t border-white/[0.08]">
            <span>BOUNDARY INTEGRITY</span>
            <span>100% OWNED</span>
          </div>
          </div>
        </div>

        {/* LAYER +1: CRYSTAL-CLEAR OPTICAL GLASS HUD OVERLAY (Z = +72px) */}
        <div
          ref={frontPlaneRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border-t border-l border-white/55 border-r border-b border-white/15 bg-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] [transform:translateZ(72px)] overflow-hidden"
        >
          {/* Thin crisp glass edge glint (does not fog text) */}
          <div className="absolute -inset-y-12 -left-1/3 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />
          <svg
            viewBox="0 0 480 330"
            className="w-full h-full opacity-80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Precision Scale-style vector contour splines & arrowheads */}
            <path
              d="M36 90 C130 90, 160 155, 250 155 C340 155, 370 110, 446 110"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="1"
            />
            <path
              d="M44 220 C145 220, 175 170, 265 170 C355 170, 385 240, 452 240"
              stroke="rgba(96,165,250,0.62)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <path
              d="M110 42 C180 82, 290 64, 380 148"
              stroke="rgba(255,255,255,0.32)"
              strokeWidth="1"
            />

            {/* Vector triangle nodes */}
            <polygon points="150,115 158,119 150,123" stroke="white" strokeWidth="1" fill="none" />
            <polygon points="295,155 303,159 295,163" stroke="#60A5FA" strokeWidth="1" fill="none" />
            <polygon points="360,210 368,214 360,218" stroke="white" strokeWidth="1" fill="none" />

            {/* Telemetry ticks */}
            <text x="20" y="26" fill="rgba(255,255,255,0.55)" fontSize="9" fontFamily="JetBrains Mono">
              1101
            </text>
            <text x="430" y="308" fill="rgba(255,255,255,0.55)" fontSize="9" fontFamily="JetBrains Mono">
              0100
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

