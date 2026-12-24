import { PLATFORM_SEO_TITLE } from './platform';
import { RESEARCH_SEO_TITLE } from './research';

/** The site's main address: used for canonical links, the sitemap and link previews. */
export const SITE_URL = 'https://www.vanceltech.com';
export const SHARE_IMAGE = `${SITE_URL}/assets/vancel-logo.png`;

export type PageSeo = { title: string; description: string };

/** Title and description per page (titles follow the source-of-truth brief). */
export const PAGE_SEO: Record<string, PageSeo> = {
  '/': {
    title: 'Vancel | Private, safe AI for regulated enterprises',
    description:
      'Vancel builds on-premise AI and the data foundation behind it, so banks, hospitals and public institutions can adopt AI without their data leaving the building.',
  },
  '/services': {
    title: PLATFORM_SEO_TITLE,
    description:
      'Vancel services: an enterprise second brain built from private AI, data engineering and AI safety. Models and pipelines run inside your own infrastructure, on data that is ready for them.',
  },
  '/research': {
    title: RESEARCH_SEO_TITLE,
    description:
      'Vancel research on how AI should behave when the stakes are real, including causal explainability for ML-driven decisions.',
  },
  '/team': {
    title: 'Our team | Vancel',
    description:
      'Meet the AI researchers, data engineers and full-stack developers behind Vancel. The people you meet in the first conversation are the people who build your system.',
  },
  // Portfolio is hidden for now (not in the sitemap or the pre-rendered pages); kept for when it returns.
  '/portfolio': {
    title: 'Portfolio | Private AI in practice | Vancel',
    description:
      'How Vancel delivers private AI inside regulated organisations across banking, healthcare, the public sector and energy.',
  },
  '/privacy': {
    title: 'Privacy Policy | Vancel',
    description:
      'What the Vancel website collects, which cookies it uses and why, and how to change your choices or contact us about your data.',
  },
  '/contact': {
    title: 'Request a private AI assessment | Vancel',
    description:
      'Talk to Vancel engineers about private AI. Get a clear view of your data readiness, your options and your risks.',
  },
};
