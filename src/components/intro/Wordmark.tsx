import { useId } from 'react';

/*
 * The VANCEL wordmark redrawn as vectors from public/assets/vancel-logo.png:
 * thin geometric capitals, both A's drawn without a crossbar (Λ).
 * Units: cap height 100, stroke 13. V, Λ and N are filled shapes so their
 * diagonals end in horizontal cuts; C, E and L are strokes.
 */

const S = 13;
const H = S / 2;

type Letter = { x: number; fill?: string; stroke?: string };

const LETTERS: Letter[] = [
  { x: 0, fill: '0,0 14.5,0 52,83.3 89.5,0 104,0 59,100 45,100' },
  { x: 129, fill: '0,100 14.5,100 52,16.7 89.5,100 104,100 59,0 45,0' },
  { x: 279, fill: '0,100 0,0 14,0 80,78 80,0 93,0 93,100 80,100 13,19 13,100' },
  { x: 425, stroke: `M 86 ${H} H 34 Q ${H} ${H} ${H} 34 V 66 Q ${H} ${100 - H} 34 ${100 - H} H 86` },
  { x: 557, stroke: `M 71 ${H} H ${H} V ${100 - H} H 71 M ${H} 50 H 66` },
  { x: 682, stroke: `M ${H} 0 V ${100 - H} H 64` },
];

export const WORDMARK_WIDTH = 746;

function Glyph({ l, paint }: { l: Letter; paint: string }) {
  return l.fill ? (
    <polygon points={l.fill} fill={paint} />
  ) : (
    <path d={l.stroke} fill="none" stroke={paint} strokeWidth={S} strokeLinejoin="miter" />
  );
}

/**
 * Animate through data attributes: [data-wm-letter] (each letter, rises
 * into place inside the baseline mask) and [data-wm-glint] (a light sweep
 * across the letters, move its x from about -200 to 900).
 */
export function Wordmark({ className, revealed }: { className?: string; /** Start fully shown (no reveal). */ revealed?: boolean }) {
  const id = useId().replace(/:/g, '');
  const grad = `wm-grad-${id}`;
  const clip = `wm-clip-${id}`;
  const mask = `wm-mask-${id}`;
  const shine = `wm-shine-${id}`;

  return (
    <svg className={className} viewBox={`-6 -10 ${WORDMARK_WIDTH + 12} 120`} role="img" aria-label="Vancel">
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
          <stop offset="0" stopColor="#BFDBFE" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clip}>
          <rect x="-6" y="-10" width={WORDMARK_WIDTH + 12} height="120" />
        </clipPath>
        <mask id={mask}>
          {LETTERS.map((l) => (
            <g key={l.x} transform={`translate(${l.x} 0)`}>
              <Glyph l={l} paint="#fff" />
            </g>
          ))}
        </mask>
      </defs>

      <g clipPath={`url(#${clip})`}>
        {LETTERS.map((l) => (
          <g key={l.x} transform={`translate(${l.x} 0)`}>
            <g data-wm-letter style={revealed ? undefined : { transform: 'translateY(120px)' }}>
              <Glyph l={l} paint={`url(#${grad})`} />
            </g>
          </g>
        ))}
      </g>

      <g mask={`url(#${mask})`}>
        <rect data-wm-glint x="-200" y="-10" width="160" height="120" fill={`url(#${shine})`} transform="skewX(-18)" opacity="0" />
      </g>
    </svg>
  );
}
