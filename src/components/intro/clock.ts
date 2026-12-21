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
const SMOOTH_FRAMES = 6;
const SMOOTH_DT = 0.05;
const MAX_WAIT = 2.2;

const timelines = new Set<Timeline>();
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
    if (smooth >= SMOOTH_FRAMES || waited > MAX_WAIT) started = true;
  }
  if (started) {
    const step = Math.min(dt, MAX_STEP);
    timelines.forEach((tl) => tl.time(Math.min(tl.duration(), tl.time() + step)));
  }
  const busy = !started || [...timelines].some((tl) => tl.time() < tl.duration());
  raf = busy && timelines.size ? requestAnimationFrame(frame) : 0;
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
