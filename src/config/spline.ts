/**
 * Spline 3D Scene Configuration
 *
 * Export your scenes from https://app.spline.design/home
 * (Export -> Code Export -> Vanilla JS / React -> copy the `.splinecode` URL)
 * and set them in `.env` or directly below.
 */
export const SPLINE_SCENES = {
  hero: (import.meta.env.VITE_SPLINE_HERO_SCENE as string | undefined) || '',
  pillars: (import.meta.env.VITE_SPLINE_PILLAR_SCENE as string | undefined) || '',
} as const;

