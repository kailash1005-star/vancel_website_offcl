/**
 * Post-build: writes a ready-made HTML file for every route (dist/<route>/index.html) with
 *  - that page's own title, description, canonical link and link-preview tags,
 *  - schema.org structured data (JSON-LD),
 *  - a plain-HTML copy of the page's real text inside #root,
 * so search engines and AI bots that do not run JavaScript can read the site. When the app
 * loads, React replaces the contents of #root with the live page as usual.
 *
 * Run automatically by `npm run build`.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const DIST = new URL('../dist/', import.meta.url);

// Load the TypeScript content through Vite, so it is exactly what the live pages use.
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let PAGES;
try {
  ({ PAGES } = await server.ssrLoadModule('/scripts/seo-pages.ts'));
} finally {
  await server.close();
}

const SITE_URL = 'https://www.vanceltech.com';
const template = await readFile(new URL('index.html', DIST), 'utf8');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const setMeta = (html, attr, key, value) =>
  html.replace(new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`), `$1${escAttr(value)}$2`);

for (const page of PAGES) {
  const pageUrl = SITE_URL + (page.path === '/' ? '/' : page.path);
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escAttr(page.title)}</title>`);
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:url', pageUrl);
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${pageUrl}$2`);

  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': page.jsonLd }).replace(/</g, '\\u003c');
  html = html.replace('</head>', `    <script type="application/ld+json">${jsonLd}</script>\n  </head>`);

  // Visually hidden (screen-reader style) until React mounts and replaces it with the live page.
  const content = `<div data-prerendered style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">${page.html}</div>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);

  const outDir = page.path === '/' ? DIST : new URL(`.${page.path}/`, DIST);
  await mkdir(outDir, { recursive: true });
  await writeFile(new URL('index.html', outDir), html);
  console.log(`prerendered ${page.path}`);
}
