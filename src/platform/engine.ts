import { useLayoutEffect, type RefObject } from 'react';

/*
 * Scroll engine for the platform page.
 *
 * Each chapter is a tall <section> with a sticky, full-screen stage inside it.
 * Scrolling through the section moves a progress value t from 0 to 1. Every
 * frame the rendered progress p follows t by a fixed fraction (SMOOTH), which
 * gives the soft, weighted lag. Each chapter then drives its elements from
 * slices of p with seg(), so many small animations can share one scroll.
 *
 * Only transform, opacity and text change, and only chapters on screen render.
 */

/** Fraction of the remaining distance p covers per 60 Hz frame. */
const SMOOTH = 0.07;

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where p sits between a and b, clamped to 0…1. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Cubic ease in-out. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Cubic ease out. */
export const eo = (t: number) => 1 - Math.pow(1 - t, 3);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export interface SceneDef {
  /** Draw the chapter at progress p (0…1). `now` is the rAF timestamp. */
  render(p: number, now: number): void;
  /** Measure anything size-dependent. Runs on mount, resize and font load. */
  layout?(): void;
  /** Render every frame while on screen, even when p is still (for loops). */
  always?: boolean;
  /** Undo anything set up outside React (listeners). */
  dispose?(): void;
}

interface Scene extends SceneDef {
  el: HTMLElement;
  p: number;
}

const scenes = new Set<Scene>();
let raf = 0;
let last = 0;
let resizeTimer = 0;

function frame(now: number) {
  const dt = last ? Math.min(64, now - last) : 16.67;
  last = now;
  const follow = 1 - Math.pow(1 - SMOOTH, dt / 16.67);
  const rm = prefersReducedMotion();
  const vh = window.innerHeight;
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    if (!(r.top < vh && r.bottom > 0)) continue;
    const span = Math.max(1, r.height - vh);
    const t = clamp(-r.top / span);
    const first = s.p < 0;
    const next = rm || first ? t : s.p + (t - s.p) * follow;
    const moved = first || Math.abs(next - s.p) > 1e-5;
    s.p = Math.abs(next - t) < 1e-4 ? t : next;
    if (moved || s.always) s.render(s.p, now);
  }
  raf = requestAnimationFrame(frame);
}

function relayout() {
  for (const s of scenes) {
    s.layout?.();
    s.p = -1;
  }
}

function onResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(relayout, 120);
}

function start() {
  if (raf) return;
  last = 0;
  window.addEventListener('resize', onResize);
  document.fonts?.ready.then(relayout);
  raf = requestAnimationFrame(frame);
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
  window.removeEventListener('resize', onResize);
}

/**
 * Register a chapter with the shared loop. `make` runs once the section is in
 * the DOM and returns the chapter's render function.
 */
export function useScene(ref: RefObject<HTMLElement | null>, make: (el: HTMLElement) => SceneDef) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scene: Scene = { ...make(el), el, p: -1 };
    scene.layout?.();
    scenes.add(scene);
    start();
    return () => {
      scene.dispose?.();
      scenes.delete(scene);
      if (scenes.size === 0) stop();
    };
    // `make` runs once per mount; chapters read live values through refs and the DOM.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}

/*
 * Fitting. A chapter's visual is drawn at a fixed design size ([data-viz-in])
 * and scaled to the stage. While the headline is showing (k = 0) it fits the
 * space below the headline; as the headline leaves (k = 1) it grows to fill
 * the stage. Optional fx / fw zoom onto a region (used on portrait screens).
 */
export interface Fit {
  measure(): void;
  place(k: number, fx?: number, fw?: number): void;
  /** Fade the headline out over the first slice of p; returns k for place(). */
  collapse(p: number): number;
  readonly scale: number;
}

export function makeFit(section: HTMLElement, max = 1.5): Fit {
  const viz = section.querySelector<HTMLElement>('[data-viz]');
  const inn = section.querySelector<HTMLElement>('[data-viz-in]');
  const head = section.querySelector<HTMLElement>('[data-head]');
  let m = { W: 1, H: 1, cw: 1, ch: 1, hh: 0 };
  let scale = 1;
  const fit: Fit = {
    get scale() {
      return scale;
    },
    measure() {
      if (!viz || !inn) return;
      const vizTop = viz.offsetTop;
      m = {
        W: inn.offsetWidth,
        H: inn.offsetHeight,
        cw: viz.clientWidth,
        ch: viz.clientHeight,
        hh: head ? Math.max(0, head.offsetTop + head.offsetHeight - vizTop) : 0,
      };
      fit.place(head ? 0 : 1);
    },
    place(k, fx, fw) {
      if (!inn) return;
      const w = fw || m.W;
      const s1 = Math.min(m.cw / w, m.ch / m.H, max);
      const s0 = Math.min(m.cw / w, (m.ch - m.hh) / m.H, max);
      const s = lerp(s0, s1, k);
      const dy = lerp(m.hh / 2, 0, k);
      const dx = fx == null ? 0 : (m.W / 2 - fx) * s;
      scale = s;
      inn.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${s})`;
    },
    collapse(p) {
      const k = ease(seg(p, 0, 0.1));
      if (head) {
        head.style.opacity = String(1 - seg(p, 0, 0.07));
        head.style.transform = `translateY(${-k * 50}px)`;
        head.style.visibility = p > 0.08 ? 'hidden' : '';
      }
      return k;
    },
  };
  return fit;
}

export const isPortrait = () => window.innerHeight > window.innerWidth;

/**
 * Portrait screens: instead of shrinking a wide diagram to a sliver, zoom in on ~72% of its
 * width and pan the camera from its left side to its right side over the chapter, so every
 * part is shown at a readable size, in order. Landscape keeps the whole diagram in view.
 */
export function placeWithPan(fit: Fit, k: number, p: number, designW: number) {
  if (!isPortrait()) {
    fit.place(k);
    return;
  }
  const span = designW * 0.72;
  const u = ease(seg(p, 0.12, 0.92));
  fit.place(k, lerp(span / 2, designW - span / 2, u), span);
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode) =>
  root.querySelector<T>(sel) as T;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode) =>
  Array.from(root.querySelectorAll<T>(sel));
