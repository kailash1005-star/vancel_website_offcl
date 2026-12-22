import { gsap } from 'gsap';

type Timeline = ReturnType<typeof gsap.timeline>;

/*
 * A clock for the brand intro. The page loads heavy 3D scenes while the
 * intro plays, and the global GSAP ticker runs with lag smoothing off, so a
 * stalled frame would jump the intro straight to its end. Timelines on this
 * clock wait until frames arrive smoothly, then advance at most one frame's
 * worth of time per frame: every moment of the motion is actually shown.
 */

const MAX_STEP = 1 / 20;
// Start the logo right away: one smooth frame is enough, and never hold the black screen.
const SMOOTH_FRAMES = 1;
const SMOOTH_DT = 0.05;
const MAX_WAIT = 0.25;

const timelines = new Set<Timeline>();
const startListeners = new Set<() => void>();
const doneListeners = new Set<() => void>();
let finished = false;

const flush = (set: Set<() => void>) => {
  const list = [...set];
  set.clear();
  list.forEach((cb) => cb());
};
let raf = 0;
let last = 0;
let started = false;
let smooth = 0;
let waited = 0;

function frame(now: number) {
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  if (!started) {
    waited += dt;
    smooth = dt > 0 && dt < SMOOTH_DT ? smooth + 1 : 0;
    if (smooth >= SMOOTH_FRAMES || waited > MAX_WAIT) {
      started = true;
      flush(startListeners);
    }
  }
  if (started) {
    const step = Math.min(dt, MAX_STEP);
    timelines.forEach((tl) => tl.time(Math.min(tl.duration(), tl.time() + step)));
  }
  const busy = !started || [...timelines].some((tl) => tl.time() < tl.duration());
  raf = busy && timelines.size ? requestAnimationFrame(frame) : 0;
  if (started && !busy && timelines.size && !finished) {
    finished = true;
    flush(doneListeners);
  }
  if (!raf) last = 0;
}

/** Play a timeline on the intro clock. Returns a function that detaches it. */
export function playOnIntroClock(tl: Timeline) {
  tl.pause(0);
  timelines.add(tl);
  if (!raf) raf = requestAnimationFrame(frame);
  return () => {
    timelines.delete(tl);
    if (!timelines.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
  };
}

/** Run `cb` once the brand intro has started playing (immediately if it already has). */
export function whenIntroClockStarted(cb: () => void) {
  if (started) {
    cb();
    return () => {};
  }
  startListeners.add(cb);
  return () => startListeners.delete(cb);
}

/** Run `cb` once the brand intro has played to its end (immediately if it already has). */
export function whenIntroClockDone(cb: () => void) {
  if (finished) {
    cb();
    return () => {};
  }
  doneListeners.add(cb);
  return () => doneListeners.delete(cb);
}
