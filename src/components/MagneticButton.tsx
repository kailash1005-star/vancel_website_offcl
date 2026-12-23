import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
}

/**
 * Restrained spring-damped magnetic wrapper adapted from React Bits Magnet
 * for Vancel's primary enterprise CTAs.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.28,
  maxOffset = 14,
}: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (reducedMotion || !wrap || !inner) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let active = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;

      inner.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (active || Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
        inner.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    const ensureLoop = () => {
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      // Touch has no cursor to follow: a tap would only make the button jump.
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = wrap.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      targetX = Math.max(-maxOffset, Math.min(maxOffset, dx));
      targetY = Math.max(-maxOffset, Math.min(maxOffset, dy));
      active = true;
      ensureLoop();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      active = false;
      ensureLoop();
    };

    wrap.addEventListener('pointermove', onPointerMove, { passive: true });
    wrap.addEventListener('pointerleave', onPointerLeave);

    return () => {
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      if (raf) window.cancelAnimationFrame(raf);
      inner.style.transform = '';
    };
  }, [reducedMotion, strength, maxOffset]);

  return (
    <div ref={wrapRef} className={`inline-block ${className}`}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

