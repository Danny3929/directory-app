import { describe, it, expect } from 'vitest';
import { areaCounts } from './areas.js';

describe('areaCounts', () => {
  it('counts gyms per area, most first, ties A to Z', () => {
    const gyms = [{ area: 'Karen' }, { area: 'Westlands' }, { area: 'Kilimani' }, { area: 'Westlands' }];
    expect(areaCounts(gyms)).toEqual([
      { area: 'Westlands', count: 2 },
      { area: 'Karen', count: 1 },
      { area: 'Kilimani', count: 1 },
    ]);
  });

  it('leaves out gyms with no area and copes with no list', () => {
    expect(areaCounts([{ area: '' }, { area: '  ' }, {}])).toEqual([]);
    expect(areaCounts(undefined)).toEqual([]);
  });
});
