/** Scroll length of the intro walkthrough, in screens. The hero deck pin starts at the same
 *  scroll position, so its choreography is offset by the same amount. */
export const INTRO_SCREENS = 8;
/** The length the hero deck timeline was authored against. */
export const INTRO_BASE_SCREENS = 9;

/**
 * Scroll progress -> walkthrough progress. Flat-ish stretches are "holds": the robot slows to a
 * near stop at each chapter so its caption can be read. The sprint and the portal get more room.
 */
const WARP: [number, number][] = [
  // 8 screens: ~0.55-screen pause on each chapter, ~0.85 between chapters, ~1.9 for the hand-over.
  [0, 0],
  [0.1125, 0.14],
  [0.181, 0.165], // hold: 00 entry
  [0.2875, 0.335],
  [0.356, 0.36], // hold: 01 data
  [0.456, 0.555],
  [0.525, 0.58], // hold: 02 private AI
  [0.625, 0.7],
  [0.694, 0.725], // hold: 03 safety
  [0.756, 0.79], // captions step aside
  [1, 1], // robot leaves, studio lifts, hero rises
];

/** Scroll positions (0-1) at the middle of each chapter hold. */
export const CHAPTER_STOPS = [0.147, 0.322, 0.49, 0.66] as const;

export function warpProgress(s: number) {
  const x = Math.min(1, Math.max(0, s));
  for (let i = 1; i < WARP.length; i++) {
    const [s1, p1] = WARP[i];
    const [s0, p0] = WARP[i - 1];
    if (x <= s1) {
      const t = (x - s0) / (s1 - s0 || 1);
      const eased = t * t * (3 - 2 * t); // smooth in and out of every segment
      return p0 + (p1 - p0) * eased;
    }
  }
  return 1;
}

/** Legacy sprint path (the sprint scene is no longer played; kept for the camera/scene rigs). */
export const RUN_START_X = -4.2;
export const RUN_DISTANCE = 6.8;
