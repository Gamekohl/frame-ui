// Runs after `ng build docs`: writes sitemap.xml and 404.html, and fails the build when a
// prerendered page would confuse search engines (wrong canonical, duplicate title, missing h1).
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://frame-ui.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '../../dist/docs/browser');

renameSync(join(root, '404/index.html'), join(root, '404.html'));
rmSync(join(root, '404'), { recursive: true });

const pages = readdirSync(root, { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
  .map((file) => ({
    path: '/' + file.replace(/\/?index\.html$/, ''),
    html: readFileSync(join(root, file), 'utf8'),
  }))
  // Shown in iframes on the blocks pages, never on their own.
  .filter(({ path }) => !path.startsWith('/block-preview/'))
  // Client redirects, vercel.json answers these with a real 308.
  .filter(({ html }) => !/http-equiv="refresh"/i.test(html))
  .sort((a, b) => (a.path < b.path ? -1 : 1));

const problems = [];
const seen = new Map();
const indexed = [];
const known = new Set(pages.map((page) => page.path));

for (const { path, html } of pages) {
  const report = (message) => problems.push(`${path}: ${message}`);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const h1Count = html.match(/<h1[\s>]/g)?.length ?? 0;

  if (canonical !== site + path) report(`canonical is ${canonical}`);
  if (h1Count !== 1) report(`${h1Count} h1 elements`);

  for (const [kind, value] of [
    ['title', html.match(/<title>([^<]*)/)?.[1]],
    ['description', html.match(/<meta name="description" content="([^"]*)"/)?.[1]],
  ]) {
    if (!value) report(`no ${kind}`);
    else if (seen.has(kind + value)) report(`same ${kind} as ${seen.get(kind + value)}`);
    seen.set(kind + value, path);
  }

  for (const [, link] of html.matchAll(/<a [^>]*?href="(\/[^"#?]*)/g)) {
    if (!known.has(link)) report(`links to ${link}, which is missing or redirects`);
  }

  if (!/<meta name="robots" content="noindex/.test(html)) indexed.push(path);
}

if (problems.length) {
  console.error(`SEO check failed:\n  ${[...new Set(problems)].join('\n  ')}`);
  process.exit(1);
}

writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\n')}
</urlset>
`,
);
console.log(`SEO check passed: ${pages.length} pages, ${indexed.length} in sitemap.xml`);
