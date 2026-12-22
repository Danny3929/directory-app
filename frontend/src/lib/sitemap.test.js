import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { liveSlugs, robotsTxt, seedSlugs, sitemapXml } from '../../scripts/build-sitemap.mjs';
import { SITE_URL } from './meta.js';

const locs = (xml) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);

describe('sitemap.xml', () => {
  it('lists the home page first, then one full address per gym', () => {
    expect(locs(sitemapXml(['beta-gym', 'alpha-gym']))).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/listing/alpha-gym`,
      `${SITE_URL}/listing/beta-gym`,
    ]);
  });

  it('lists a gym once, and skips slugs that are not plain letters, digits and dashes', () => {
    const xml = sitemapXml(['alpha-gym', 'alpha-gym', 'bad slug', '<script>', '', 'x--y', 'UPPER']);
    expect(locs(xml)).toEqual([`${SITE_URL}/`, `${SITE_URL}/listing/alpha-gym`]);
    expect(xml).not.toContain('<script>');
  });

  it('is valid sitemap XML with the standard namespace', () => {
    const xml = sitemapXml(['alpha-gym']);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  });

  it('the seed list gives every one of the 45 seed gyms', () => {
    expect(locs(sitemapXml(seedSlugs()))).toHaveLength(46);
  });

  it('the committed file has the home page and every seed gym', () => {
    const xml = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
    const listed = new Set(locs(xml));
    expect(listed.has(`${SITE_URL}/`)).toBe(true);
    for (const slug of seedSlugs()) expect(listed.has(`${SITE_URL}/listing/${slug}`), slug).toBe(true);
  });
});

describe('reading gyms from the live API', () => {
  const page = (results, next) => ({ ok: true, json: async () => ({ results, next }) });

  it('follows every "next" page', async () => {
    const answers = {
      first: page([{ slug: 'a' }, { slug: 'b' }], 'second'),
      second: page([{ slug: 'c' }], null),
    };
    expect(await liveSlugs('first', async (url) => answers[url])).toEqual(['a', 'b', 'c']);
  });

  it('fails loudly on an error answer, so the build can fall back to the seed list', async () => {
    await expect(liveSlugs('x', async () => ({ ok: false, status: 503 }))).rejects.toThrow('503');
  });
});

describe('robots.txt', () => {
  it('lets search engines in, keeps owner pages and the API out, and names the sitemap', () => {
    const lines = robotsTxt().split('\n');
    expect(lines).toContain('User-agent: *');
    expect(lines).toContain('Disallow: /dashboard');
    expect(lines).toContain('Disallow: /api/');
    expect(lines).not.toContain('Disallow: /');
    expect(lines).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  it('the committed file matches what the script writes', () => {
    // Git on Windows may check the file out with \r\n line ends; the rules are the same.
    const file = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    expect(file).toBe(robotsTxt());
  });
});
