import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useNavigationType, useSearchParams } from 'react-router';
import { fetchListings, fetchZips } from '../api/listings.js';
import { filterByText, filterByRadius, filterByTags, filterByPrice, sortByDistance, sortByCheapest, sortByFeatured } from '../lib/search.js';
import { parseSearch, buildSearch, RADII } from '../lib/urlState.js';
import { gymImage, tagCounts } from '../lib/gymImage.js';
import { tagLabel } from '../lib/tags.js';
import { isOverBudget, priceRangeError, priceText } from '../lib/price.js';
import GymCard from '../components/GymCard.jsx';
import AreaRow from '../components/AreaRow.jsx';
import { AreaRowSkeleton, GymGridSkeleton } from '../components/Skeletons.jsx';
import PageMeta from '../components/PageMeta.jsx';
import { DEFAULT_DESCRIPTION } from '../lib/meta.js';

const ZIP_LENGTH = 5;
const PRICE_DIGITS = 6;
const SEARCH_DELAY_MS = 300;
// Load more shows this many more gyms each time (the guide asks for 12 per page).
const PAGE_SIZE = 12;

// What the visitor typed in a price box -> a number, or null for empty.
// Anything that is not a digit (letters, commas, spaces) is dropped, so '4,000' is 4000.
const toPrice = (text) => {
  const digits = text.replace(/\D/g, '').slice(0, PRICE_DIGITS);
  return digits === '' ? null : Number(digits);
};

export default function SearchPage({ favourites = [], onToggleFavourite }) {
  // The search choices live in the address bar too (?q=box&zip=00619...), so
  // links can be shared and reloads keep them. useSearchParams reads and writes it.
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  // The page keeps its own copy, so typing is instant: the router updates the
  // address a moment later (it uses React transitions).
  const [filters, setFilters] = useState(() => parseSearch(searchParams));
  // Demo switch: opening the page with ?fail=1 makes the first load fail,
  // so the error state can be shown. "Try again" then works.
  const [demoFail] = useState(() => searchParams.get('fail') === '1');
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState({ status: 'loading', listings: [], zips: [], error: '' });

  useEffect(() => {
    let cancelled = false;
    const fail = demoFail && attempt === 0;
    Promise.all([fetchListings({ fail }), fetchZips()])
      .then(([listings, zips]) => {
        if (!cancelled) setData({ status: 'ready', listings, zips, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setData({ status: 'error', listings: [], zips: [], error: err.message });
      });
    // If the page is left or retried, ignore the old answer when it arrives.
    return () => {
      cancelled = true;
    };
  }, [attempt, demoFail]);

  // Write the choices into the address. replace: true means no extra
  // Back-button step for every letter typed. navigate() keeps buildSearch's
  // plain commas (?tags=boxing,yoga); setSearchParams would write %2C.
  const wanted = buildSearch(filters);
  useEffect(() => {
    if (wanted !== window.location.search) navigate({ search: wanted }, { replace: true });
    // Only when the choices change; the address catching up must not write again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);

  const retry = () => {
    setData((old) => ({ ...old, status: 'loading' }));
    setAttempt((n) => n + 1);
  };

  // Dan's spec: any new search choice is a new search, so it goes back to the first 12.
  // Only Load more passes a page of its own.
  const update = (change) => setFilters((old) => ({ ...old, page: 1, ...change }));

  // Debounce (Dan's spec): the box shows each letter at once (text), but the list
  // and address (filters.q) only change after SEARCH_DELAY_MS with no new letter.
  const [text, setText] = useState(filters.q);

  // The address changed from outside this page: a link (PUSH, e.g. "Find a gym"
  // in the menu) or Back/Forward (POP). Take the choices from it. Our own writes
  // are REPLACE and are skipped, so they never undo what the visitor just typed.
  useEffect(() => {
    if (navigationType === 'REPLACE') return;
    const fromAddress = parseSearch(searchParams);
    setFilters((old) => (buildSearch(old) === buildSearch(fromAddress) ? old : fromAddress));
    setText(fromAddress.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);
  useEffect(() => {
    // Every new letter cancels the old timer (cleanup below) and starts a new one.
    const timer = setTimeout(() => {
      setFilters((old) => (old.q === text ? old : { ...old, q: text, page: 1 }));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);
  // Enter and "Clear search" skip the wait.
  const searchNow = (value) => {
    setText(value);
    update({ q: value });
  };

  const zipCode = filters.zip.trim();
  const origin = data.zips.find((z) => z.zip === zipCode) ?? null;
  const zipIncomplete = zipCode !== '' && !origin && zipCode.length < ZIP_LENGTH;
  const zipUnknown = zipCode !== '' && !origin && !zipIncomplete;
  const needsOrigin = filters.sort === 'distance' && !origin;
  // The radius is kept in the address even without a ZIP, but only used once we know where "you" are.
  const radiusOn = Boolean(origin && filters.radius);

  // How many gyms have each tag: the chip counts.
  const counts = useMemo(() => tagCounts(data.listings), [data.listings]);
  const allTags = Object.keys(counts).sort();
  // A tag in a shared link that no gym has is ignored, like ?radius=7.
  const activeTags = useMemo(() => filters.tags.filter((t) => counts[t]), [filters.tags, counts]);
  const toggleTag = (tag) =>
    update({ tags: activeTags.includes(tag) ? activeTags.filter((t) => t !== tag) : [...activeTags, tag] });

  // Min more than Max: say so and leave the price filter off (Dan's spec).
  const priceError = priceRangeError(filters.min, filters.max);
  const priceOn = !priceError && (filters.min != null || filters.max != null);
  const budget = priceError ? null : filters.max;

  // Phones only: the filters fold behind one button so "no gyms" or "could not load"
  // is on screen without scrolling. CSS keeps them always open from 720 px up.
  // A price mistake keeps them open, so its message is never hidden.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterCount =
    (zipCode ? 1 : 0) + (radiusOn ? 1 : 0) + (filters.sort !== 'featured' ? 1 : 0) +
    (priceOn || priceError ? 1 : 0) + activeTags.length;
  const showFilters = filtersOpen || Boolean(priceError);

  const results = useMemo(() => {
    const matched = filterByPrice(
      filterByTags(filterByRadius(filterByText(data.listings, filters.q), origin, filters.radius), activeTags),
      filters.min,
      filters.max,
    );
    // Always run the distance sort first: it adds distanceKm to each gym when
    // we know the ZIP, and gives the A to Z tie order the other sorts keep.
    const byDistance = sortByDistance(matched, origin);
    if (filters.sort === 'cheapest') return sortByCheapest(byDistance);
    if (filters.sort === 'featured') return sortByFeatured(byDistance);
    return byDistance;
  }, [data.listings, filters.q, filters.sort, filters.radius, filters.min, filters.max, activeTags, origin]);

  // Only the first page * 12 gyms are drawn; Load more raises the page by one.
  const shown = results.slice(0, filters.page * PAGE_SIZE);
  const hasMore = shown.length < results.length;

  // After Load more, move keyboard focus to the first new gym, so keyboard and
  // screen-reader users carry on from there instead of being left on a button.
  const gridRef = useRef(null);
  const focusFrom = useRef(null);
  useEffect(() => {
    if (focusFrom.current == null) return;
    const links = gridRef.current?.querySelectorAll('.card-top a');
    links?.[focusFrom.current]?.focus();
    focusFrom.current = null;
  }, [shown.length]);
  const loadMore = () => {
    focusFrom.current = shown.length;
    update({ page: filters.page + 1 });
  };

  return (
    <main className="page">
      {/* Every filtered search (?q=yoga) is the same page to Google: one official address. */}
      <PageMeta title="Find a gym in Nairobi" description={DEFAULT_DESCRIPTION} canonical="/" />
      <header className="intro">
        <h1>Gyms near home or work, across Nairobi</h1>
        <p className="lead">Monthly prices and what each gym offers, area by area.</p>
      </header>

      {/* The one search box. Enter or the Search button searches at once (no 300 ms wait). */}
      <form
        className="search-pill"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          searchNow(text);
        }}
      >
        <label htmlFor="q" className="visually-hidden">Search gyms</label>
        <input
          id="q"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Try Westlands or yoga"
        />
        <button type="submit">Search</button>
      </form>

      {data.status === 'ready' && <AreaRow listings={data.listings} current={filters.q} />}
      {data.status === 'loading' && <AreaRowSkeleton />}

      <div className="filters">
        <button
          type="button"
          className="filters-toggle"
          aria-expanded={showFilters}
          aria-controls="filters"
          onClick={() => setFiltersOpen(!showFilters)}
        >
          Filters and sort{filterCount > 0 ? ` (${filterCount} on)` : ''}
        </button>
        <div id="filters" className="controls" data-open={showFilters}>
          <div className="field">
            <label htmlFor="zip">Your ZIP code</label>
            <input
              id="zip"
              type="text"
              inputMode="numeric"
              maxLength={ZIP_LENGTH}
              value={filters.zip}
              onChange={(e) => update({ zip: e.target.value })}
              placeholder="e.g. 00619"
            />
          </div>
          <div className="field">
            <label htmlFor="radius">Within</label>
            <select
              id="radius"
              value={origin ? (filters.radius ?? '') : ''}
              disabled={!origin}
              aria-describedby={origin ? undefined : 'radius-hint'}
              onChange={(e) => update({ radius: e.target.value === '' ? null : Number(e.target.value) })}
            >
              <option value="">Any distance</option>
              {RADII.map((km) => (
                <option key={km} value={km}>
                  {km} km
                </option>
              ))}
            </select>
            {!origin && (
              <p id="radius-hint" className="hint">
                {zipUnknown ? 'Pick a ZIP above to filter by distance' : 'Enter a ZIP to filter by distance'}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="sort">Sort by</label>
            <select id="sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
              <option value="featured">Featured first</option>
              <option value="cheapest">Cheapest first</option>
              <option value="distance">Nearest first</option>
            </select>
          </div>
          {/* Two plain number boxes. type="text" + inputMode="numeric" gives a number
              keypad on phones without the spinner arrows and odd values of type="number". */}
          <fieldset className="field-price">
            <legend>Price a month</legend>
            <div className="price-boxes">
              <div className="field">
                <label htmlFor="min">Min Ksh</label>
                <input
                  id="min"
                  type="text"
                  inputMode="numeric"
                  value={filters.min ?? ''}
                  aria-invalid={priceError ? true : undefined}
                  aria-describedby={priceError ? 'price-error' : undefined}
                  onChange={(e) => update({ min: toPrice(e.target.value) })}
                  placeholder="Any"
                />
              </div>
              <div className="field">
                <label htmlFor="max">Max Ksh</label>
                <input
                  id="max"
                  type="text"
                  inputMode="numeric"
                  value={filters.max ?? ''}
                  aria-invalid={priceError ? true : undefined}
                  aria-describedby={priceError ? 'price-error' : undefined}
                  onChange={(e) => update({ max: toPrice(e.target.value) })}
                  placeholder="Any"
                />
              </div>
            </div>
            {priceError && (
              <p id="price-error" className="hint hint-error" role="alert">
                {priceError}
              </p>
            )}
          </fieldset>
          {allTags.length > 0 && (
            // Toggle buttons: aria-pressed tells screen readers "pressed" or "not pressed".
            <fieldset className="field-tags">
              <legend>Tags (gyms must have all you pick)</legend>
              <ul className="tag-chips">
                {allTags.map((tag) => (
                  <li key={tag}>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={activeTags.includes(tag)}
                      onClick={() => toggleTag(tag)}
                    >
                      {tagLabel(tag)} ({counts[tag]})
                    </button>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
        </div>
      </div>

      {data.status === 'ready' && zipIncomplete && (
        <p className="muted">ZIP codes have 5 digits.</p>
      )}

      {data.status === 'ready' && zipUnknown && (
        <div className="notice notice-warn" role="status">
          <p>We don't recognise ZIP {zipCode}. Did you mean one of these?</p>
          <ul className="zip-list">
            {data.zips.map((z) => (
              <li key={z.zip}>
                <button type="button" onClick={() => update({ zip: z.zip })}>
                  {z.zip} {z.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.status === 'ready' && needsOrigin && (
        <p className="muted">
          Not sorted by distance. {zipCode === '' ? 'Enter your ZIP code to sort by distance.' : 'Pick a ZIP code above.'}
        </p>
      )}

      {data.status === 'loading' && (
        <>
          {/* One real message for screen readers; the grey cards are hidden from them. */}
          <p role="status" className="visually-hidden">
            Loading gyms…
          </p>
          <GymGridSkeleton count={PAGE_SIZE} />
        </>
      )}

      {data.status === 'error' && (
        <div className="notice notice-error" role="alert">
          <p>{data.error}</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {data.status === 'ready' && results.length === 0 && (
        <div className="notice">
          {radiusOn ? (
            <>
              <p>
                No gyms within {filters.radius} km of {zipCode}
                {filters.q ? ` match "${filters.q}"` : ''}.
              </p>
              <button type="button" onClick={() => update({ radius: null })}>
                Show any distance
              </button>
            </>
          ) : activeTags.length > 0 ? (
            <>
              <p>
                No gyms have all of: {activeTags.map(tagLabel).join(', ')}
                {filters.q ? ` and match "${filters.q}"` : ''}.
              </p>
              <button type="button" onClick={() => update({ tags: [] })}>
                Clear tags
              </button>
            </>
          ) : priceOn ? (
            <>
              <p>
                No gyms have a plan {priceText(filters.min, filters.max)}
                {filters.q ? ` and match "${filters.q}"` : ''}.
              </p>
              <button type="button" onClick={() => update({ min: null, max: null })}>
                Clear price
              </button>
            </>
          ) : (
            <>
              <p>No gyms match "{filters.q}".</p>
              <button type="button" onClick={() => searchNow('')}>
                Clear search
              </button>
            </>
          )}
        </div>
      )}

      {data.status === 'ready' && results.length > 0 && (
        <>
          <p className="muted result-count" aria-live="polite">
            {hasMore ? `Showing ${shown.length} of ${results.length} gyms` : `${results.length} ${results.length === 1 ? 'gym' : 'gyms'}`}
          </p>
          <ul className="gym-grid" ref={gridRef}>
            {shown.map((gym) => (
              <GymCard
                key={gym.id}
                gym={gym}
                image={gymImage(gym)}
                overBudget={isOverBudget(gym, budget) ? budget : null}
                isFavourite={favourites.includes(gym.id)}
                onToggleFavourite={onToggleFavourite && (() => onToggleFavourite(gym.id))}
              />
            ))}
          </ul>
          {hasMore && (
            <div className="load-more">
              {/* A real link to the next page (?page=2 opens with 24 gyms), so search
                  engines can reach every gym and Ctrl-click opens a new tab. A plain
                  click stays on this page and adds the next 12 in place. */}
              <a
                className="button-link"
                href={`/${buildSearch({ ...filters, page: filters.page + 1 })}`}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  loadMore();
                }}
              >
                Load more gyms
              </a>
            </div>
          )}
        </>
      )}
    </main>
  );
}
