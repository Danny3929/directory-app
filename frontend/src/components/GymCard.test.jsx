// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import GymCard from './GymCard.jsx';

afterEach(cleanup);

const gym = {
  id: 1, slug: 'acacia-athletics', name: 'Acacia Athletics', address: '22 Langata Rd', area: 'Karen', city: 'Nairobi',
  priceMin: 3000, priceMax: 6000, isFeatured: false, description: 'Women-friendly gym.', tags: ['womens', 'personal-training'],
};

const show = () => render(<MemoryRouter><ul><GymCard gym={gym} /></ul></MemoryRouter>);

describe('GymCard (DESIGN.md, Gym card)', () => {
  it('shows tags as words, the same as the filter chips, not raw slugs', () => {
    show();
    const tags = within(screen.getByRole('list', { name: 'Tags' }));
    expect(tags.getAllByRole('listitem').map((li) => li.textContent)).toEqual(["Women's", 'Personal training']);
  });
});
