/*
 * Copy for the /research page, word for word from SourceofTruth.md
 * ("Page 4: Research"). Anything the document leaves open is kept as a
 * [bracketed] placeholder, exactly as written there, until it is supplied.
 *
 * Open items (SourceofTruth.md, "Open Items for Kailash"):
 * - author surname, paper link, summary, "why it matters", year and venue
 * - confirm the research team locations (Germany and India)
 * - focus-area wording to be confirmed with the research team
 */

export const RESEARCH_SEO_TITLE = 'Research | AI safety and explainability | Vancel';

export const RESEARCH_HERO = {
  eyebrow: 'Research',
  heading: 'Research that keeps AI honest.',
  // "(Confirm team locations before publishing.)"
  body: 'Safe enterprise AI is a research problem before it is an engineering one. Our research team, working across Germany and India, studies how AI systems reach their decisions and how organisations can trust them.',
};

/** Words used on the explainability diagram; from the focus area below. */
export const EXPLAIN = {
  what: 'What it predicted',
  why: 'Why it decided',
  line: 'Understanding why a model decided, not only what it predicted.',
};

export interface Publication {
  title: string;
  authors: string;
  year: string;
  summary: string;
  tags: string[];
  /** Placeholder text in [brackets] until the hyperlink exists. */
  link: string;
  pdf?: string;
}

export const FEATURED = {
  label: 'Featured research',
  title: 'Causal explainability in ML-driven investment decisions by German banks in the financial industry',
  author: 'Kailash [surname], Founder and CEO, Vancel',
  summaryLabel: 'Summary',
  summary: '[Add once the paper is final.]',
  whyLabel: 'Why it matters',
  why: '[Add once the paper is final.]',
  button: 'Read the paper',
  link: '[hyperlink to be added]',
  meta: '[Year] · [Venue or status]',
  tags: ['causal explainability', 'financial services', 'model risk'],
};

export const FOCUS = {
  eyebrow: 'Research focus areas',
  heading: 'What we study.',
  areas: [
    {
      id: 'explain',
      title: 'Explainability and causality.',
      line: 'Understanding why a model decided, not only what it predicted.',
    },
    {
      id: 'deploy',
      title: 'Safe deployment in regulated settings.',
      line: 'How private and on-premise AI changes the risk picture.',
    },
    {
      id: 'data',
      title: 'Data quality and model accuracy.',
      line: 'How cleaner, better-labelled data changes what models can do.',
    },
  ],
};

/**
 * The two steps of the deployment diagram. Wording from the comparison table
 * in SourceofTruth.md ("What is on-premise AI?").
 */
export const DEPLOY = [
  {
    id: 'public',
    tab: 'Public AI service',
    rows: [
      { k: 'Where your data goes', v: 'To the provider’s servers' },
      { k: 'Audit and explainability', v: 'Limited visibility' },
    ],
  },
  {
    id: 'private',
    tab: 'Private, on-premise AI',
    rows: [
      { k: 'Where your data goes', v: 'Stays in your infrastructure' },
      { k: 'Audit and explainability', v: 'Full control and logs' },
    ],
  },
];

/** Repeatable card template: add a paper by adding an entry. */
export const PUBLICATIONS: Publication[] = [
  {
    title: FEATURED.title,
    authors: 'Kailash [surname]',
    year: '[Year]',
    summary: '[Add once the paper is final.]',
    tags: FEATURED.tags,
    link: FEATURED.link,
  },
];

export const RESEARCH_CTA = {
  heading: 'Working on a related problem?',
  body: 'If you are exploring explainability, model risk or safe AI in a regulated setting, we would like to hear from you.',
  button: 'Get in touch',
};

/** A value is still a placeholder while it holds [brackets]. */
export const isPlaceholder = (v: string) => /\[[^\]]+\]/.test(v);
