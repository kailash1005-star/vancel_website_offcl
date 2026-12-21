import type { CSSProperties } from 'react';

/*
 * An abstract causal graph: inputs on the left, a hidden layer, one decision on
 * the right. Deliberately unlabelled; it illustrates "why a model decided",
 * not any real model. Scenes drive it through data attributes:
 *   [data-edge]   a path with pathLength 1; set --d (0…1) to draw it
 *   [data-strong] edges on the strongest path, highlighted by class .on
 *   [data-node]   nodes, faded in by opacity
 */

const IN = [70, 150, 230, 310].map((y) => [40, y] as const);
const MID = [110, 200, 290].map((y) => [180, y] as const);
const OUT = [320, 200] as const;

const EDGES: { a: readonly [number, number]; b: readonly [number, number]; strong?: boolean }[] = [
  { a: IN[0], b: MID[0] },
  { a: IN[1], b: MID[0], strong: true },
  { a: IN[1], b: MID[1] },
  { a: IN[2], b: MID[1] },
  { a: IN[2], b: MID[2] },
  { a: IN[3], b: MID[2] },
  { a: MID[0], b: OUT, strong: true },
  { a: MID[1], b: OUT },
  { a: MID[2], b: OUT },
];

const curve = (a: readonly [number, number], b: readonly [number, number]) => {
  const mx = (a[0] + b[0]) / 2;
  return `M ${a[0]} ${a[1]} C ${mx} ${a[1]}, ${mx} ${b[1]}, ${b[0]} ${b[1]}`;
};

export function CausalGraph({ className, style, dark }: { className?: string; style?: CSSProperties; dark?: boolean }) {
  const stroke = dark ? 'rgba(255,255,255,0.35)' : 'rgba(9,11,16,0.28)';
  const fill = dark ? '#fff' : '#090B10';
  return (
    <svg viewBox="0 0 360 380" className={className} style={style} aria-hidden="true">
      {EDGES.map((e, i) => (
        <path
          key={i}
          data-edge={i}
          data-strong={e.strong ? '' : undefined}
          className="rs-edge"
          d={curve(e.a, e.b)}
          pathLength={1}
          fill="none"
          stroke={stroke}
          strokeWidth={1.6}
          style={{ strokeDasharray: 1, strokeDashoffset: 'calc(1 - var(--d, 1))' }}
        />
      ))}
      {[...IN, ...MID].map(([x, y], i) => (
        <circle key={i} data-node cx={x} cy={y} r={i < IN.length ? 7 : 9} fill={dark ? '#0d0f14' : '#fff'} stroke={fill} strokeWidth={1.8} />
      ))}
      <circle data-node data-out cx={OUT[0]} cy={OUT[1]} r={14} fill="#2563EB" />
      <circle cx={OUT[0]} cy={OUT[1]} r={5} fill="#fff" />
    </svg>
  );
}
