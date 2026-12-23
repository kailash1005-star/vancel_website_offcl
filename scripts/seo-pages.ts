/**
 * Build-time SEO/AEO content for every route: a plain-HTML version of the page's real text
 * (for crawlers and AI bots that do not run JavaScript) and schema.org structured data.
 * Everything is read from src/content, so it always matches the live pages.
 * Used by scripts/prerender.mjs after `vite build`.
 */
import {
  CLOSING_CTA_COPY,
  HERO_COPY,
  PILLARS_COPY,
  PLAN_COPY,
  SUCCESS_COPY,
  TEAM_COPY,
  TRUST_STRIP_COPY,
} from '../src/content/homepage';
import { COMPARE, CTA, DATA, HERO, ONPREM, SAFETY, WORKFLOWS } from '../src/content/platform';
import { FEATURED, FOCUS, RESEARCH_CTA, RESEARCH_HERO, isPlaceholder } from '../src/content/research';
import { PORTFOLIO_COPY, PORTFOLIO_PROJECTS } from '../src/content/portfolio';
// (Portfolio is hidden for now: its page below is built but not published. Add it back to PAGES to restore.)
import { CONTACT_COPY } from '../src/content/contact';
import { PAGE_SEO, SHARE_IMAGE, SITE_URL } from '../src/content/seo';

export type PrerenderPage = {
  path: string;
  title: string;
  description: string;
  html: string;
  jsonLd: object[];
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Leave out anything that is still a [placeholder]. */
const real = (s: string | undefined) => (s && !isPlaceholder(s) ? s : '');
const p = (s: string) => (real(s) ? `<p>${esc(s)}</p>` : '');
const h = (lvl: 1 | 2 | 3, s: string) => `<h${lvl}>${esc(s)}</h${lvl}>`;
const ul = (items: readonly string[]) =>
  items.filter(real).length ? `<ul>${items.filter(real).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
const url = (path: string) => SITE_URL + (path === '/' ? '/' : path);

const NAV = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/research', 'Research'],
  ['/#team', 'Team'],
  ['/contact', 'Contact'],
] as const;
const nav = `<nav aria-label="Site">${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join(' ')}</nav>`;

// ---------------------------------------------------------------- structured data
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Vancel',
  legalName: 'Vancel Technologies',
  url: `${SITE_URL}/`,
  logo: SHARE_IMAGE,
  description: PAGE_SEO['/'].description,
  slogan: HERO_COPY.h1,
  knowsAbout: ['Private AI', 'On-premise AI', 'Data engineering', 'AI safety', 'Explainable AI', 'AI governance'],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    url: url('/contact'),
    availableLanguage: ['English'],
  },
};

const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: `${SITE_URL}/`,
  name: 'Vancel',
  publisher: { '@id': ORG_ID },
  inLanguage: 'en',
};

const services = PILLARS_COPY.items.map((item) => ({
  '@type': 'Service',
  name: item.name,
  serviceType: item.name,
  description: `${item.headline}. ${item.description}`,
  provider: { '@id': ORG_ID },
  areaServed: 'Worldwide',
  audience: { '@type': 'Audience', audienceType: TRUST_STRIP_COPY.industries.join(', ') },
}));

const webPage = (path: string, type = 'WebPage') => ({
  '@type': type,
  '@id': `${url(path)}#webpage`,
  url: url(path),
  name: PAGE_SEO[path].title,
  description: PAGE_SEO[path].description,
  isPartOf: { '@id': SITE_ID },
  about: { '@id': ORG_ID },
  inLanguage: 'en',
});

const breadcrumb = (path: string, name: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name, item: url(path) },
  ],
});

// ---------------------------------------------------------------- pages
const home: PrerenderPage = {
  path: '/',
  ...PAGE_SEO['/'],
  html: [
    h(1, HERO_COPY.h1),
    p(HERO_COPY.subhead),
    p(TRUST_STRIP_COPY.label),
    ul(TRUST_STRIP_COPY.industries),
    h(2, PILLARS_COPY.heading),
    ...PILLARS_COPY.items.map((i) => h(3, `${i.name}: ${i.headline}`) + p(i.description) + ul(i.points)),
    h(2, PLAN_COPY.heading),
    `<ol>${PLAN_COPY.steps.map((s) => `<li><strong>${esc(s.title)}</strong> ${esc(s.description)}</li>`).join('')}</ol>`,
    h(2, SUCCESS_COPY.heading),
    ul(SUCCESS_COPY.outcomes),
    h(2, TEAM_COPY.heading),
    p(TEAM_COPY.intro),
    h(2, CLOSING_CTA_COPY.heading),
    p(CLOSING_CTA_COPY.body),
    `<p><a href="/contact">${esc(CLOSING_CTA_COPY.button)}</a></p>`,
  ].join(''),
  jsonLd: [organization, website, webPage('/'), ...services],
};

const services_page: PrerenderPage = {
  path: '/services',
  ...PAGE_SEO['/services'],
  html: [
    `<p><strong>${esc(HERO.tagline)}</strong></p>`,
    h(1, HERO.heading),
    p(HERO.body),
    h(2, WORKFLOWS.heading),
    p(WORKFLOWS.body),
    h(2, DATA.heading),
    p(DATA.body),
    `<ol>${DATA.stages.map((s) => `<li><strong>${esc(s.label)}</strong>: ${esc(s.line)}</li>`).join('')}</ol>`,
    p(DATA.footer),
    h(2, SAFETY.heading),
    p(SAFETY.body),
    h(2, COMPARE.heading),
    `<table><thead><tr>${COMPARE.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${COMPARE.rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>`,
    ul(COMPARE.blockers.map((b) => `${b.before}${b.name}${b.after}`)),
    p(COMPARE.closing),
    h(2, ONPREM.heading),
    p(ONPREM.body),
    h(2, CTA.heading),
    p(CTA.body),
    `<p><a href="/contact">Request a private AI assessment</a></p>`,
  ].join(''),
  jsonLd: [
    webPage('/services'),
    breadcrumb('/services', 'Services'),
    {
      '@type': 'Service',
      name: `Vancel ${HERO.tagline}`,
      alternateName: HERO.tagline,
      serviceType: 'Private enterprise AI',
      description: `${HERO.heading} ${HERO.body}`,
      provider: { '@id': ORG_ID },
      url: url('/services'),
      areaServed: 'Worldwide',
    },
    ...services,
  ],
};

const research: PrerenderPage = {
  path: '/research',
  ...PAGE_SEO['/research'],
  html: [
    h(1, RESEARCH_HERO.heading),
    p(RESEARCH_HERO.body),
    h(2, FEATURED.label),
    h(3, FEATURED.title),
    p(FEATURED.summary),
    p(FEATURED.why),
    h(2, FOCUS.heading),
    ...FOCUS.areas.map((a) => h(3, a.title) + p(a.line)),
    h(2, RESEARCH_CTA.heading),
    p(RESEARCH_CTA.body),
    `<p><a href="/contact">${esc(RESEARCH_CTA.button)}</a></p>`,
  ].join(''),
  jsonLd: [webPage('/research', 'CollectionPage'), breadcrumb('/research', 'Research')],
};

const portfolio: PrerenderPage = {
  path: '/portfolio',
  ...PAGE_SEO['/portfolio'],
  html: [
    h(1, PORTFOLIO_COPY.heading),
    p(PORTFOLIO_COPY.intro),
    ...PORTFOLIO_PROJECTS.map(
      (pr) =>
        h(2, `${pr.sector}: ${pr.title}`) +
        p(pr.client) +
        p(`The challenge: ${pr.challenge}`) +
        p(`What we built: ${pr.built}`) +
        ul(pr.pillars)
    ),
    p(PORTFOLIO_COPY.note),
    h(2, PORTFOLIO_COPY.cta.heading),
    p(PORTFOLIO_COPY.cta.body),
  ].join(''),
  jsonLd: [webPage('/portfolio', 'CollectionPage'), breadcrumb('/portfolio', 'Portfolio')],
};

const team: PrerenderPage = {
  path: '/team',
  ...PAGE_SEO['/team'],
  html: [
    h(1, TEAM_COPY.heading),
    p(TEAM_COPY.intro),
    ...TEAM_COPY.groups.map(
      (g) => h(2, g.title) + `<ul>${g.members.map((m) => `<li>${esc(m.name)}, ${esc(m.role)}</li>`).join('')}</ul>`
    ),
    ...TEAM_COPY.values.map((v) => h(3, v.title) + p(v.body)),
    p(TEAM_COPY.careers),
  ].join(''),
  jsonLd: [
    webPage('/team', 'AboutPage'),
    breadcrumb('/team', 'Team'),
    ...TEAM_COPY.members.map((m) => ({
      '@type': 'Person',
      name: m.name,
      jobTitle: m.role,
      worksFor: { '@id': ORG_ID },
      ...(m.photo ? { image: SITE_URL + m.photo } : {}),
      ...(m.linkedin ? { sameAs: [m.linkedin] } : {}),
    })),
  ],
};

const contact: PrerenderPage = {
  path: '/contact',
  ...PAGE_SEO['/contact'],
  html: [
    h(1, CONTACT_COPY.heading),
    p(CONTACT_COPY.intro),
    h(2, 'What happens next'),
    `<ol>${CONTACT_COPY.next.map((s) => `<li><strong>${esc(s.title)}</strong>. ${esc(s.body)}</li>`).join('')}</ol>`,
    h(2, 'What do you need?'),
    ul(CONTACT_COPY.interests),
  ].join(''),
  jsonLd: [webPage('/contact', 'ContactPage'), breadcrumb('/contact', 'Contact')],
};

void portfolio; // hidden for now
export const PAGES: PrerenderPage[] = [home, services_page, research, team, contact].map((pg) => ({
  ...pg,
  html: `${nav}<main>${pg.html}</main>`,
}));
