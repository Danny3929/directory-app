import { describe, it, expect } from 'vitest';
import { clip, gymDescription, gymJsonLd, safeJsonLd, DEFAULT_DESCRIPTION, MAX_DESCRIPTION, SITE_URL } from './meta.js';

const gym = {
  name: 'Iron Den Gym', area: 'Kilimani', priceMin: 3000, priceMax: 6000, tags: ['classes', 'womens'],
};

describe('gymDescription', () => {
  it("is built from the gym's own facts, in plain words", () => {
    expect(gymDescription(gym)).toBe(
      "Iron Den Gym in Kilimani, Nairobi. Ksh 3,000 to 6,000 a month. Classes, Women's. See photos and send an enquiry.",
    );
  });

  it('leaves out facts the gym does not have', () => {
    expect(gymDescription({ name: 'Bare Gym', priceMin: 2500 })).toBe(
      'Bare Gym in Nairobi. Ksh 2,500 a month. See photos and send an enquiry.',
    );
  });

  it('never runs past what search engines show, and ends on a whole word', () => {
    const long = { ...gym, tags: Array.from({ length: 30 }, (_, i) => `tag-number-${i}`) };
    const text = gymDescription(long);
    expect(text.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(text.endsWith('…')).toBe(true);
    expect(text).not.toMatch(/[\s,]…$/);
  });
});

describe('clip', () => {
  it('keeps a short line as it is', () => {
    expect(clip('Short line.')).toBe('Short line.');
  });

  it('cuts at a space, not in the middle of a word', () => {
    expect(clip('alpha beta gamma', 12)).toBe('alpha beta…');
  });

  it('the site-wide line fits', () => {
    expect(DEFAULT_DESCRIPTION.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
  });
});

describe('gymJsonLd (structured data Google reads as a business listing)', () => {
  const full = {
    ...gym, slug: 'iron-den-gym', description: 'Racks and classes.', address: '12 Argwings Kodhek Rd',
    city: 'Nairobi', zip: '00100', lat: -1.2921, lng: 36.7834,
  };

  it('describes the gym as an ExerciseGym with its address, map point and prices', () => {
    expect(gymJsonLd(full, { src: '/images/boxing.webp' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ExerciseGym',
      name: 'Iron Den Gym',
      url: `${SITE_URL}/listing/iron-den-gym`,
      description: 'Racks and classes.',
      image: `${SITE_URL}/images/boxing.webp`,
      address: {
        '@type': 'PostalAddress', addressCountry: 'KE', streetAddress: '12 Argwings Kodhek Rd',
        addressLocality: 'Kilimani', addressRegion: 'Nairobi', postalCode: '00100',
      },
      geo: { '@type': 'GeoCoordinates', latitude: -1.2921, longitude: 36.7834 },
      priceRange: 'Ksh 3,000 to 6,000 a month',
      currenciesAccepted: 'KES',
    });
  });

  it('leaves out facts the gym does not have instead of sending them empty', () => {
    const data = gymJsonLd({ name: 'Bare Gym', slug: 'bare-gym' });
    expect(Object.keys(data)).toEqual(['@context', '@type', 'name', 'url', 'address']);
    expect(data.address).toEqual({ '@type': 'PostalAddress', addressCountry: 'KE' });
  });
});

describe('safeJsonLd', () => {
  it('an owner-typed name cannot close the script tag and run code', () => {
    const text = safeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(text).not.toContain('<');
    expect(JSON.parse(text).name).toBe('</script><script>alert(1)</script>');
  });
});
