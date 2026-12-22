import { describe, it, expect } from 'vitest';
import { clip, gymDescription, DEFAULT_DESCRIPTION, MAX_DESCRIPTION } from './meta.js';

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
