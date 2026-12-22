/** Scroll length of the intro walkthrough, in screens. The hero deck pin starts at the same
 *  scroll position, so its choreography is offset by the same amount. */
export const INTRO_SCREENS = 16;
/** The length the hero deck timeline was authored against. */
export const INTRO_BASE_SCREENS = 9;

/**
 * Scroll progress -> walkthrough progress. Flat-ish stretches are "holds": the robot slows to a
 * near stop at each chapter so its caption can be read. The sprint and the portal get more room.
 */
const WARP: [number, number][] = [
  [0, 0],
  [0.07, 0.14],
  [0.115, 0.165], // hold: 00 entry
  [0.19, 0.335],
  [0.235, 0.36], // hold: 01 data
  [0.305, 0.555],
  [0.35, 0.58], // hold: 02 private AI
  [0.42, 0.7],
  [0.465, 0.725], // hold: 03 safety
  [0.56, 0.78],
  [0.86, 0.88], // sprint past the marquee: about 4.8 screens of scroll
  [1, 1],
];

/** Scroll positions (0-1) at the middle of each chapter hold. */
export const CHAPTER_STOPS = [0.0925, 0.2125, 0.3275, 0.4425] as const;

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

/** The sprint: the robot runs from RUN_START_X to RUN_START_X + RUN_DISTANCE (world units). */
export const RUN_START_X = -4.2;
export const RUN_DISTANCE = 6.8;
