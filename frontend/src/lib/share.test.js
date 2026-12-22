import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SHARE_IMAGE, SITE_URL, canonicalUrl } from './meta.js';

// WhatsApp, Facebook and LinkedIn never run the site's JavaScript: the preview
// they show for a shared link comes only from the tags written in index.html.
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const content = (attr, key) => {
  const all = [...html.matchAll(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`, 'g'))];
  expect(all.length, key).toBe(1);
  return all[0][1];
};

describe('canonicalUrl', () => {
  it('is the full public address of the page', () => {
    expect(canonicalUrl('/listing/iron-den')).toBe(`${SITE_URL}/listing/iron-den`);
  });

  it('drops the ?search part, a #part and a trailing slash, so one page has one address', () => {
    expect(canonicalUrl('/listing/iron-den/?ref=whatsapp#photos')).toBe(`${SITE_URL}/listing/iron-den`);
  });

  it('the home page ends in a single slash', () => {
    expect(canonicalUrl('/')).toBe(`${SITE_URL}/`);
    expect(canonicalUrl('')).toBe(`${SITE_URL}/`);
  });

  it('is always https on the production address, never localhost', () => {
    expect(SITE_URL).toMatch(/^https:\/\/[^/]+$/);
    expect(SITE_URL).not.toMatch(/localhost|127\.0\.0\.1/);
  });
});

describe('index.html share tags (what chat apps read)', () => {
  it('has one canonical link, on the same address as the code', () => {
    const links = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)];
    expect(links.length).toBe(1);
    expect(links[0][1]).toBe(canonicalUrl('/'));
  });

  it('has a full set of Open Graph tags, each once', () => {
    expect(content('property', 'og:type')).toBe('website');
    expect(content('property', 'og:site_name')).toBe('Nairobi Gyms');
    expect(content('property', 'og:title')).toBe('Find a gym in Nairobi');
    expect(content('property', 'og:description').length).toBeGreaterThan(50);
    expect(content('property', 'og:url')).toBe(canonicalUrl('/'));
    expect(content('property', 'og:image:alt').length).toBeGreaterThan(20);
    expect(content('name', 'twitter:card')).toBe('summary_large_image');
  });

  it('the share picture is a full address to a real 1200 x 630 JPEG', () => {
    expect(content('property', 'og:image')).toBe(SHARE_IMAGE);
    expect(content('property', 'og:image:width')).toBe('1200');
    expect(content('property', 'og:image:height')).toBe('630');

    const file = readFileSync(new URL(`../../public/${SHARE_IMAGE.split('/').pop()}`, import.meta.url));
    expect([file[0], file[1]]).toEqual([0xff, 0xd8]); // JPEG
    // Chat apps skip pictures over a few hundred KB.
    expect(file.length).toBeLessThan(300 * 1024);
    // Size from the JPEG frame header (SOF0-SOF2): height then width.
    let at = 2;
    while (at < file.length && !(file[at] === 0xff && file[at + 1] >= 0xc0 && file[at + 1] <= 0xc2)) {
      at += 2 + file.readUInt16BE(at + 2);
    }
    expect({ width: file.readUInt16BE(at + 7), height: file.readUInt16BE(at + 5) }).toEqual({ width: 1200, height: 630 });
  });
});
