/*
 * Copy for the Services page (/services; it was /platform, which now redirects here).
 *
 * Headlines and body copy are taken word for word from SourceofTruth.md
 * ("Page 2: What we do"), as its global rules require. Demo screens use
 * illustrative example data and are labelled "Example data" on the page;
 * none of it is a client result or a measured figure.
 */

export const PLATFORM_SEO_TITLE = 'Services | Enterprise second brain: private AI, data and safety | Vancel';

export const PRIMARY_CTA = 'Request a private AI assessment';

export const HERO = {
  eyebrow: 'Services',
  /** The key line of the page: shown large between the label and the headline. */
  tagline: 'Enterprise second brain',
  heading: 'Making enterprise AI adoption possible, safely.',
  body: 'Most AI projects do not fail because the model is weak. They fail because the data is not ready, the risk team cannot say yes, or the cost and control sit with someone else. Vancel fixes those three things together.',
};

export const WORKFLOWS = {
  eyebrow: 'Enterprise AI adoption',
  heading: 'Adoption means AI doing real work, inside your organisation, every day.',
  body: 'A demo is not adoption. Adoption is when AI is trusted with real data, wired into real workflows, approved by security and compliance, and still affordable at scale.',
};

export const DATA = {
  eyebrow: 'Data engineering',
  heading: 'Good AI starts with good data.',
  body: 'Models are only as good as what they learn from. Most enterprise data is scattered, inconsistent and full of noise.',
  stages: [
    { id: 'extract', label: 'Extract', line: 'Extracting data from your systems' },
    { id: 'dedupe', label: 'Deduplicate', line: 'Removing duplicates' },
    { id: 'outliers', label: 'Clean', line: 'Removing outliers and unusable records' },
    { id: 'label', label: 'Label', line: 'Labelling what matters' },
    { id: 'load', label: 'Load', line: 'Loading it into a clean, governed warehouse' },
  ],
  footer:
    'Your models are built on that warehouse, which is why the higher the quality of your data, the higher the accuracy of your AI.',
};

export const SAFETY = {
  eyebrow: 'AI safety',
  heading: 'Safety is how regulated organisations say yes.',
  body: 'We design for it from the first sprint: models whose decisions can be explained, data access that is controlled and logged, and governance that maps to the frameworks your regulators already use.',
};

export const COMPARE = {
  eyebrow: 'Private, on-premise AI',
  heading: 'Remove the three blockers and adoption follows.',
  columns: ['Comparison', 'Public AI service', 'Private, on-premise AI with Vancel'],
  rows: [
    ['Where your data goes', 'To the provider’s servers', 'Stays in your infrastructure'],
    ['Who owns the model you build', 'The provider', 'You'],
    ['How you are billed', 'Per token and per seat', 'Planned infrastructure cost'],
    ['Audit and explainability', 'Limited visibility', 'Full control and logs'],
    ['Fit for regulated data', 'Often restricted', 'Designed for it'],
  ],
  blockers: [
    { name: 'security', before: 'The ', after: ' blocker goes away, because data never leaves.' },
    { name: 'cost', before: 'The ', after: ' blocker goes away, because you own the models and the meter.' },
    { name: 'trust', before: 'The ', after: ' blocker goes away, because decisions can be traced and explained.' },
  ],
  closing: 'What is left is the interesting part: building things your people use.',
};

export const ONPREM = {
  eyebrow: 'On-premise AI',
  heading: 'On-premise means inside your own walls.',
  body: 'On-premise AI runs in your own data centre or private environment, behind your own firewall. Where air-gapped operation is required, we design for that too.',
};

export const CTA = {
  heading: 'Not sure where you stand?',
  body: 'A private AI assessment is a focused conversation with our engineers. You leave with a clear view of your data readiness, your options and your risks.',
};
