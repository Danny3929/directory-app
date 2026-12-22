// Words for search results: the line Google shows under a page's title.
// Plain functions, no React. PageMeta puts them into the page head.
import { formatPrice } from './price.js';
import { tagLabel } from './tags.js';

// The one public address of the site. Canonical links and share tags must be
// full addresses, so they all start with this. index.html holds the same text
// (meta.test.js checks the two match). Change both if the site moves.
export const SITE_URL = 'https://directory-app-gtyc.vercel.app';
export const SITE_NAME = 'Nairobi Gyms';
// 1200 x 630 picture apps show beside a shared link (source: tools/share-image.html).
export const SHARE_IMAGE = `${SITE_URL}/share.jpg`;

// The page's one official address: no ?search part and no trailing slash, so
// "/listing/x", "/listing/x/" and "/listing/x?ref=wa" all count as one page.
export function canonicalUrl(path = '/') {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '').replace(/^\/*/, '/');
  return `${SITE_URL}${clean}`;
}

// Search engines cut descriptions at roughly 155-160 characters.
export const MAX_DESCRIPTION = 160;

// The site-wide line, also written in index.html for crawlers that skip JavaScript.
export const DEFAULT_DESCRIPTION =
  'Find a gym in Nairobi. Search by area, price and facilities, compare photos and prices, then send the gym an enquiry.';

// Cuts a long line at a word break and ends it with "…", so it never stops mid-word.
export function clip(text, max = MAX_DESCRIPTION) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:]+$/, '')}…`;
}

// One gym's own line, built from its facts so no two gyms share one:
// "Iron Den Gym in Kilimani, Nairobi. Ksh 3,000 to 6,000 a month. Classes, Women's. See photos and send an enquiry."
export function gymDescription(gym) {
  const place = gym.area ? ` in ${gym.area}, Nairobi` : ' in Nairobi';
  const parts = [`${gym.name}${place}.`];
  if (gym.priceMin != null) parts.push(`${formatPrice(gym)} a month.`);
  if (gym.tags?.length) parts.push(`${gym.tags.map(tagLabel).join(', ')}.`);
  parts.push('See photos and send an enquiry.');
  return clip(parts.join(' '));
}
