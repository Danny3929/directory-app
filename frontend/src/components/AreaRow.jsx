import { Link } from 'react-router';
import { areaCounts } from '../lib/areas.js';

// "Browse by area": a row of photo links, one per area with the most gyms.
// Each tile is a real link (/?q=Kilimani), so it works without JavaScript tricks,
// can be opened in a new tab, and search engines can follow it.
// The photo is decorative (alt=""): the area name is the link text.
const AREA_PHOTOS = {
  Kilimani: 'classes.webp',
  Kileleshwa: 'yoga-2.webp',
  Lavington: 'pilates.webp',
  Westlands: 'cardio.webp',
  'Upper Hill': 'strength.webp',
  Karen: 'outdoor.webp',
};
const FALLBACK_PHOTO = 'weights.webp';
const MAX_AREAS = 5;

export default function AreaRow({ listings, current = '' }) {
  const areas = areaCounts(listings).slice(0, MAX_AREAS);
  if (areas.length === 0) return null;
  const base = import.meta.env.BASE_URL;
  const chosen = current.trim().toLowerCase();

  return (
    <section className="areas" aria-labelledby="areas-heading">
      <h2 id="areas-heading">Browse by area</h2>
      <ul className="area-row">
        {areas.map(({ area, count }) => (
          <li key={area}>
            <Link
              className="area-tile"
              to={`/?q=${encodeURIComponent(area)}`}
              aria-current={chosen === area.toLowerCase() ? 'true' : undefined}
            >
              <img src={`${base}images/${AREA_PHOTOS[area] ?? FALLBACK_PHOTO}`} alt="" width="160" height="160" loading="lazy" decoding="async" />
              <span className="area-name">{area}</span>
              <span className="area-count">
                {count} {count === 1 ? 'gym' : 'gyms'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
