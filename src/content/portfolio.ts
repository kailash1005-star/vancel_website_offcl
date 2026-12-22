/* Portfolio content. Placeholder engagements: no client names, figures or results
   until the client approves them. Replace `status` with 'published' and fill the
   real details per project when approved. */
export type PortfolioProject = {
  id: string;
  sector: 'Banking' | 'Healthcare' | 'Public sector' | 'Energy';
  client: string;
  title: string;
  challenge: string;
  built: string;
  pillars: string[];
  image: string;
  /** Colour the portfolio hero shifts to while this project is in focus. */
  accent: string;
  status: 'placeholder' | 'published';
};

export const PORTFOLIO_COPY = {
  eyebrow: 'Portfolio',
  heading: 'Private AI, shipped inside real organisations.',
  intro:
    'A look at the kind of work Vancel delivers: AI that runs inside the client\u2019s own walls, on data that is ready for it, with safety built in from the first day.',
  noteTitle: 'Client stories are being approved.',
  note: 'Each project is shown anonymised. Names and results appear only once the client has approved them.',
  cta: {
    heading: 'Your project could be next.',
    body: 'Tell us what is blocking AI in your organisation. We will map the path from first conversation to production.',
  },
} as const;

export const PORTFOLIO_SECTORS = ['All', 'Banking', 'Healthcare', 'Public sector', 'Energy'] as const;

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'banking',
    sector: 'Banking',
    client: 'A mid-size bank',
    title: 'A private assistant for regulated teams',
    challenge:
      'Risk and compliance could not approve AI that sent customer data to an outside model.',
    built:
      'A private assistant running entirely inside the bank\u2019s infrastructure, with audit trails and safety controls from day one.',
    pillars: ['Private AI', 'Data readiness', 'Day-one safety'],
    image: '/assets/sector-banking.jpg',
    accent: '#1D4ED8',
    status: 'placeholder',
  },
  {
    id: 'healthcare',
    sector: 'Healthcare',
    client: 'A regional healthcare provider',
    title: 'Clinical knowledge, kept on-site',
    challenge:
      'Valuable records sat in disconnected systems, and patient data could not leave the premises.',
    built:
      'A data layer that made records usable for AI, with a private model that answers staff questions without data leaving the site.',
    pillars: ['Data readiness', 'Private AI'],
    image: '/assets/sector-healthcare.jpg',
    accent: '#0F766E',
    status: 'placeholder',
  },
  {
    id: 'public',
    sector: 'Public sector',
    client: 'A public-sector agency',
    title: 'Explainable AI that auditors can follow',
    challenge:
      'Any AI decision had to be explained and defended, and cost had to be predictable year to year.',
    built:
      'A sovereign deployment with explainability and monitoring built in, on a fixed and predictable cost model.',
    pillars: ['Day-one safety', 'Private AI'],
    image: '/assets/sector-public.jpg',
    accent: '#9F1239',
    status: 'placeholder',
  },
  {
    id: 'energy',
    sector: 'Energy',
    client: 'An energy and manufacturing operator',
    title: 'Operational AI at the edge of the plant',
    challenge:
      'Operational data was sensitive and spread across sites, and teams needed answers without a cloud round trip.',
    built:
      'On-premise AI connected to site data, with governance controls that operations and security both signed off.',
    pillars: ['Private AI', 'Data readiness', 'Day-one safety'],
    image: '/assets/sector-energy.jpg',
    accent: '#C2410C',
    status: 'placeholder',
  },
];
