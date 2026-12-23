/** Menu items. An empty href shows the label without a link. */
export const NAV_LINKS: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '/services' },
  { label: 'Research', href: '/research' },
  // The team lives on the homepage: this jumps straight to it (skipping the intro).
  { label: 'Team', href: '#team' },
  // Portfolio is hidden while it is being finished. To bring it back, restore this line and
  // see HIDDEN_ROUTES in src/lib/router.ts.
  // { label: 'Portfolio', href: '/portfolio' },
  { label: 'Contact', href: '/contact' },
];

export const PRIMARY_CTA = 'Request a private AI assessment';

export const HERO_COPY = {
  h1: 'Adopt AI without handing over your data.',
  subhead:
    'Vancel designs, builds and runs private AI inside your own infrastructure, on data that is ready for it, with safety built in from the first day.',
  primaryCta: PRIMARY_CTA,
  secondaryLink: 'See what we do',
} as const;

export const TRUST_STRIP_COPY = {
  label: 'Built for organisations where data cannot leave.',
  industries: ['Banking', 'Healthcare', 'Public sector', 'Manufacturing and energy'],
} as const;

export const PROBLEM_COPY = {
  heading: 'The AI your teams want is the AI your compliance team cannot approve.',
  body: 'You have seen what AI can do. You have also seen what happens when sensitive data goes into someone else’s cloud. So pilots stall, shadow tools spread, and the token bill grows with every question asked.',
  items: [
    {
      title: 'Stuck pilots.',
      description: 'Promising demos that never clear security review.',
    },
    {
      title: 'Data you cannot trust.',
      description: 'Models are only as good as the data behind them, and most enterprise data is not ready.',
    },
    {
      title: 'Rented intelligence.',
      description: 'Every query is metered, and every prompt leaves your control.',
    },
  ],
  stakes: 'Wait too long and competitors move. Move too fast and a single leak undoes years of trust.',
} as const;

export const GUIDE_COPY = {
  heading: 'We have a simple belief: you should own your intelligence.',
  body: 'Vancel is an AI-native company. We put models, orchestration and pipelines inside your infrastructure, so your sensitive data stays where it is and your AI belongs to you. We care as much about how AI is adopted as how fast. Safety is how regulated organisations get to production, so we design for it from the start.',
  researchLinkLabel: 'Read our research',
} as const;

export const PILLARS_COPY = {
  heading: '3 key pillars for enterprise AI adoption',
  items: [
    {
      id: 'private-ai',
      number: '01',
      name: 'Private AI',
      headline: 'Intelligence that runs on your ground',
      description:
        'On-premise and local models, orchestration and pipelines inside your infrastructure. No data leaves, no per-token cost.',
      points: [
        'Runs in your own data centre or private environment, behind your firewall',
        'Your own models, trained on your own data, with no vendor token pricing',
        'Costs follow your infrastructure, not a usage meter',
        'Air-gapped operation where it is required',
      ],
      linkLabel: 'Learn more',
    },
    {
      id: 'data-engineering',
      number: '02',
      name: 'Data engineering',
      headline: 'Data your AI can actually learn from',
      description:
        'Cleaned, labelled, deduplicated and warehouse-ready, so accuracy starts high and stays high.',
      points: [
        'Data audit and readiness report',
        'ETL pipelines out of your existing systems',
        'Cleaning and labelling: duplicates, outliers and unusable records removed',
        'A governed warehouse built for AI use',
      ],
      linkLabel: 'Learn more',
    },
    {
      id: 'ai-safety',
      number: '03',
      name: 'AI safety',
      headline: 'Fast because it is safe',
      description:
        'Explainability, governance and risk controls designed in, so approval is a step, not a roadblock.',
      points: [
        'Risk and impact assessment',
        'Explainability and monitoring',
        'Governance aligned with NIST AI RMF, ISO/IEC 42001 and EU AI Act expectations',
        'Documentation your auditors can use',
      ],
      linkLabel: 'Learn more',
    },
  ],
} as const;

export const PLAN_COPY = {
  heading: 'From first conversation to production, in plain steps.',
  steps: [
    {
      number: '01',
      title: 'Assess.',
      description:
        'We review your data, infrastructure and risk requirements and tell you honestly what is possible.',
    },
    {
      number: '02',
      title: 'Prepare.',
      description: 'We clean and structure the data your AI will depend on.',
    },
    {
      number: '03',
      title: 'Deploy.',
      description: 'We run models and pipelines inside your environment.',
    },
    {
      number: '04',
      title: 'Govern.',
      description: 'We put monitoring, explainability and safety controls in place, and keep them working.',
    },
  ],
} as const;

export const SUCCESS_COPY = {
  heading: 'AI your security team signs off on and your people actually use.',
  outcomes: [
    'Sensitive data stays inside your infrastructure.',
    'Your own models, trained on your own data.',
    'Costs you can predict, not a meter that runs on every question.',
    'Decisions you can explain to an auditor.',
  ],
} as const;

export const CASE_STUDIES_COPY = {
  heading: 'What this looks like in practice.',
  slots: [
    {
      sector: 'Banking',
      status: 'Case study slot',
      note: 'Reserved for approved client story.',
    },
    {
      sector: 'Healthcare',
      status: 'Case study slot',
      note: 'Reserved for approved client story.',
    },
    {
      sector: 'Public sector & Energy',
      status: 'Case study slot',
      note: 'Reserved for approved client story.',
    },
  ],
} as const;

export const RESEARCH_COPY = {
  heading: 'Thinking that goes beyond the pitch.',
  body: 'We publish research on how AI should behave when the stakes are real. Start with our work on causal explainability in ML-driven investment decisions.',
  linkLabel: 'Read our research',
} as const;

export const CLOSING_CTA_COPY = {
  heading: 'Find out what private AI could look like for you.',
  body: 'A private AI assessment is a focused conversation with our engineers. You leave with a clear view of your data readiness, your options and your risks.',
  button: PRIMARY_CTA,
} as const;


export type TeamMember = { name: string; role: string; photo?: string; linkedin?: string };

// The team page lists people by group, in this order.
const TEAM_GROUPS: ReadonlyArray<{ title: string; members: ReadonlyArray<TeamMember> }> = [
  {
    title: 'Leadership',
    members: [
      { name: 'Kailash', role: 'Founder and CEO', photo: '/assets/team/kailash.jpg' },
      { name: 'Vetri Murugan', role: 'Co-founder and CTO', photo: '/assets/team/vetri.jpg' },
      { name: 'Shan', role: 'Head of Operations', photo: '/assets/team/shan.jpg' },
    ],
  },
  {
    title: 'Engineering',
    members: [
      { name: 'Gowtham B', role: 'Forward Deployed Engineer', photo: '/assets/team/gowtham.jpg' },
      { name: 'John Rohith Midhun J', role: 'AI Full Stack Engineer', photo: '/assets/team/john.jpg' },
    ],
  },
  {
    title: 'Sales',
    members: [{ name: 'Yakash Nagaraj', role: 'Senior Client Partner', photo: '/assets/team/yakash.jpg' }],
  },
];

export const TEAM_COPY = {
  heading: 'The people behind the work.',
  intro:
    'Vancel brings together AI researchers, data engineers, full-stack developers and Zoho specialists. The people you meet in the first conversation are the people who build your system.',
  // Add `photo` (e.g. '/assets/team/name.jpg') and `linkedin` per member when available.
  groups: TEAM_GROUPS,
  members: TEAM_GROUPS.flatMap((g) => g.members) as ReadonlyArray<TeamMember>,
  values: [
    { title: 'Own it.', body: 'Your data and your models belong to you.' },
    { title: 'Safe first.', body: 'Speed that costs trust is not speed.' },
    { title: 'Plain talk.', body: 'We explain things so you can decide for yourself.' },
  ],
  careers: 'Want to build safe AI with us? We would like to meet you.',
  careersLink: 'Get in touch',
} as const;
