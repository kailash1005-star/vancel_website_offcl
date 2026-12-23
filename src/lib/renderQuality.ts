/**
 * Device-aware render sharpness for the site's WebGL scenes.
 *
 * Every 3D scene keeps its exact design; only the internal resolution it draws at adapts to the
 * device, so phones, tablets and modest laptops stay smooth. At normal viewing distance the
 * difference is not visible, but the GPU work drops sharply (it scales with the square of this).
 */
type Nav = Navigator & { deviceMemory?: number };

let cached: number | null = null;

/** The largest device-pixel-ratio a WebGL scene should render at on this device. */
export function renderPixelRatio(): number {
  if (typeof window === 'undefined') return 1;
  if (cached !== null) return Math.min(window.devicePixelRatio || 1, cached);

  const nav = navigator as Nav;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 8; // not reported by every browser: assume capable
  const smallScreen = Math.min(window.screen.width, window.screen.height) < 768;
  const touch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const modest = cores <= 4 || memory <= 4;

  if (smallScreen) cached = modest ? 1 : 1.5; // phones
  else if (touch) cached = modest ? 1.25 : 1.5; // tablets
  else cached = modest ? 1.25 : 1.75; // laptops and desktops

  return Math.min(window.devicePixelRatio || 1, cached);
}
