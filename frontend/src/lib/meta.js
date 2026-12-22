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

// Facts about one gym for Google, as schema.org structured data (JSON-LD).
// ExerciseGym is schema.org's kind of LocalBusiness for gyms. Facts the gym
// does not have are left out rather than sent empty.
// image: { src } from gymImage(), a site path made into a full address here.
export function gymJsonLd(gym, image) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ExerciseGym',
    name: gym.name,
    url: canonicalUrl(`/listing/${gym.slug}`),
  };
  if (gym.description) data.description = gym.description;
  if (image?.src) data.image = new URL(image.src, SITE_URL).href;
  const address = { '@type': 'PostalAddress', addressCountry: 'KE' };
  if (gym.address) address.streetAddress = gym.address;
  if (gym.area) address.addressLocality = gym.area;
  if (gym.city) address.addressRegion = gym.city;
  if (gym.zip) address.postalCode = gym.zip;
  data.address = address;
  if (Number.isFinite(gym.lat) && Number.isFinite(gym.lng)) {
    data.geo = { '@type': 'GeoCoordinates', latitude: gym.lat, longitude: gym.lng };
  }
  if (gym.priceMin != null) {
    data.priceRange = `${formatPrice(gym)} a month`;
    data.currenciesAccepted = 'KES';
  }
  return data;
}

// JSON for inside a <script> tag. JSON.stringify alone would leave "</script>"
// in a gym name as it is, ending the tag early; "\u003c" means the same "<" to
// a JSON reader but can never close the tag.
export function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
