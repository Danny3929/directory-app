// Writes public/sitemap.xml and public/robots.txt, the two files that tell
// search engines which pages exist. Runs before every build (npm "prebuild").
//
// Gyms come from the live API, so gyms owners add are listed too. If the API
// does not answer (the free backend sleeps; no network), it falls back to the
// seed list in src/data/listings.json and says so, so a build never fails here.
//
//   node scripts/build-sitemap.mjs            live API, seed as fallback
//   SITEMAP_SOURCE=seed node scripts/...      seed only (tests, offline)
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SITE_URL, canonicalUrl } from '../src/lib/meta.js';

const API = process.env.SITEMAP_API ?? `${SITE_URL}/api/v1/listings/?page_size=100`;
const publicDir = new URL('../public/', import.meta.url);

// Only gyms with a plain slug become addresses: letters, digits and dashes.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const escapeXml = (text) =>
  text.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

export function seedSlugs() {
  const seed = JSON.parse(readFileSync(new URL('../src/data/listings.json', import.meta.url), 'utf8'));
  return seed.map((gym) => gym.slug);
}

// Follows the API's "next" links until every page is read.
export async function liveSlugs(url = API, fetchPage = fetch, timeoutMs = 90_000) {
  const slugs = [];
  for (let next = url, pages = 0; next && pages < 50; pages++) {
    const res = await fetchPage(next, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new Error(`API answered ${res.status}`);
    const body = await res.json();
    slugs.push(...body.results.map((gym) => gym.slug));
    next = body.next;
  }
  return slugs;
}

export function sitemapXml(slugs) {
  const paths = ['/', ...[...new Set(slugs)].filter((s) => SLUG.test(s)).sort().map((s) => `/listing/${s}`)];
  const urls = paths.map((p) => `  <url><loc>${escapeXml(canonicalUrl(p))}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Owner pages and the API are not for search results; everything else is open.
export function robotsTxt() {
  return ['User-agent: *', 'Disallow: /dashboard', 'Disallow: /api/', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n');
}

async function main() {
  let slugs;
  let source = 'live API';
  if (process.env.SITEMAP_SOURCE === 'seed') {
    slugs = seedSlugs();
    source = 'seed list (SITEMAP_SOURCE=seed)';
  } else {
    try {
      slugs = await liveSlugs();
    } catch (err) {
      slugs = seedSlugs();
      source = `seed list, because the live API failed: ${err.message}`;
    }
  }
  writeFileSync(new URL('sitemap.xml', publicDir), sitemapXml(slugs));
  writeFileSync(new URL('robots.txt', publicDir), robotsTxt());
  console.log(`sitemap.xml: ${new Set(slugs).size} gyms from the ${source}`);
}

// Run only when started as a script, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
