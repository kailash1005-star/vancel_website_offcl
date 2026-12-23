import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Phones and tablets only (touch is the only input). Mouse, trackpad and laptop scrolling are
 * left exactly as they are.
 *
 * A finger flick throws a page much further than a mouse wheel moves it, so one flick could
 * skip several steps of the pinned scroll scenes. Here GSAP takes over touch scrolling: it
 * keeps pinned scenes in step with the finger (no pin jitter while the page glides) and gives
 * a flick a shorter, steadier glide. The animations themselves are untouched; only how far a
 * flick carries the page changes. Areas that scroll on their own (the team card row, an open
 * project panel, the mobile menu) still scroll natively.
 */
export function setupTouchScroll() {
  if (typeof window === 'undefined' || ScrollTrigger.isTouch !== 1) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ScrollTrigger.normalizeScroll({
    allowNestedScroll: true,
    // Glide time grows with flick speed: a gentle flick glides a little, a hard one further.
    momentum: (self: { velocityY: number }) => Math.min(1.8, 0.3 + Math.abs(self.velocityY) / 3000),
  });
}
