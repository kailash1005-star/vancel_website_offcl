import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import SplitText from '@/components/SplitText';
import { cn } from '@/lib/utils';

/*
 * A chapter: a tall section (`len`) with a sticky full-screen stage. The
 * headline sits over the top of the stage; the visual is drawn at a fixed
 * design size (`w` × `h`) inside [data-viz-in] and scaled by makeFit().
 */
interface StageProps {
  id?: string;
  label: string;
  /** Scroll length, e.g. '420vh'. */
  len: string;
  /** Design size of the visual. */
  w: number;
  h: number;
  /** Space kept free under the visual for a dock or a switch, in px. */
  bottom?: number;
  head?: ReactNode;
  /** Visual, drawn in design pixels. */
  children: ReactNode;
  /** Unscaled layers over the stage (labels, docks, switches). */
  overlay?: ReactNode;
  /** Show the "Example data" note. */
  example?: boolean;
  className?: string;
}

export const Stage = forwardRef<HTMLElement, StageProps>(function Stage(
  { id, label, len, w, h, bottom = 16, head, children, overlay, example, className },
  ref
) {
  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className={cn('relative', className)}
      style={{ height: len }}
    >
      <div className="pf-stage sticky top-0 h-screen overflow-hidden">
        {head && (
          <div data-head className="absolute inset-x-0 top-0 z-[4] px-6 pt-[clamp(96px,13vh,132px)] text-center will-change-transform">
            {head}
          </div>
        )}
        <div data-viz className="absolute inset-x-0 top-[72px]" style={{ bottom } as CSSProperties}>
          <div data-viz-in className="absolute left-1/2 top-1/2 origin-center will-change-transform" style={{ width: w, height: h }}>
            {children}
          </div>
        </div>
        {overlay}
        {example && (
          <span className="pointer-events-none absolute bottom-4 right-5 z-[5] font-mono text-[10px] uppercase tracking-[0.16em] text-ink/35">
            Example data
          </span>
        )}
      </div>
    </section>
  );
});

/** Chapter headline block: optional tagline, line-split headline, short body. The eyebrow is no
 *  longer shown (it still names the chapter in the page's chapter rail). */
export function Head({
  tagline,
  heading,
  body,
  size = 'md',
  as = 'h2',
}: {
  eyebrow: string;
  tagline?: string;
  heading: string;
  body?: string;
  size?: 'md' | 'lg';
  as?: 'h1' | 'h2';
}) {
  return (
    <div className="mx-auto max-w-[min(92vw,880px)]">
      {tagline && (
        <p className="mb-4 font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-cobalt">
          {tagline}
        </p>
      )}
      <SplitText
        text={heading}
        tag={as}
        trigger={as === 'h1' ? 'load' : 'view'}
        splitType="lines"
        mask
        effect="rise"
        delay={90}
        duration={1.05}
        threshold={0}
        rootMargin="0px"
        className={cn(
          'block font-semibold tracking-[-0.035em] text-ink',
          // With a tagline, the tagline is the big line and the headline sits under it, smaller.
          tagline
            ? 'text-[clamp(1.4rem,2.6vw,2.2rem)] leading-[1.3] tracking-[-0.025em]'
            : size === 'lg'
            ? 'text-[clamp(2.4rem,5.6vw,4.9rem)] leading-[1.02]'
            : 'text-[clamp(1.9rem,4vw,3.35rem)] leading-[1.06]'
        )}
      />
      {body && (
        <p className="mx-auto mt-4 max-w-[640px] text-[clamp(0.95rem,1.25vw,1.06rem)] leading-relaxed text-ink/60">
          {body}
        </p>
      )}
    </div>
  );
}
