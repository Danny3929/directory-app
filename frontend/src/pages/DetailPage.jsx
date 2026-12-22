import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import FavouriteButton from '../components/FavouriteButton.jsx';
import GymCard from '../components/GymCard.jsx';
import PhotoGallery from '../components/PhotoGallery.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { DetailSkeleton } from '../components/Skeletons.jsx';
import { fetchListing, fetchSimilarListings } from '../api/listings.js';
import { gymImage } from '../lib/gymImage.js';
import { formatPrice } from '../lib/price.js';
import { tagLabel } from '../lib/tags.js';
import { backLink } from '../lib/route.js';
import { gymDescription, gymJsonLd } from '../lib/meta.js';
import PageMeta from '../components/PageMeta.jsx';
import JsonLd from '../components/JsonLd.jsx';

// One gym in full. The page asks the fake API for it by slug and shows one of:
// loading, error (with Try again), not found, or the gym.
// favourites is the list of saved ids; the heart passes this gym's id up.
export default function DetailPage({ slug, favourites = [], onToggleFavourite }) {
  // The card link left a note of the page it came from (see GymCard).
  const { state: cameFrom } = useLocation();
  const back = backLink(cameFrom);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', gym: null, error: '' });
  // Similar gyms load on their own, so a failure there never hides the gym.
  // Each answer remembers which load it belongs to; until the current one
  // answers, the section shows 'loading' (no setState inside the effect).
  const [similarTry, setSimilarTry] = useState(0);
  const similarKey = `${slug}#${similarTry}`;
  const [similarAnswer, setSimilarAnswer] = useState(null);
  const similar =
    similarAnswer?.key === similarKey ? similarAnswer : { status: 'loading', gyms: [] };

  useEffect(() => {
    let cancelled = false;
    const key = `${slug}#${similarTry}`;
    fetchSimilarListings(slug)
      .then((gyms) => !cancelled && setSimilarAnswer({ key, status: 'ready', gyms }))
      .catch((err) => !cancelled && setSimilarAnswer({ key, status: 'error', gyms: [], error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [slug, similarTry]);

  useEffect(() => {
    let cancelled = false;
    fetchListing(slug)
      .then((gym) => {
        if (!cancelled) setState({ status: gym ? 'ready' : 'notfound', gym, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: 'error', gym: null, error: err.message });
      });
    // Ignore an old answer if the slug changed or the page was left.
    return () => {
      cancelled = true;
    };
  }, [slug, attempt]);

  const retry = () => {
    setState({ status: 'loading', gym: null, error: '' });
    setAttempt((n) => n + 1);
  };

  const { status, gym, error } = state;
  const image = gym && gymImage(gym);
  // The gallery starts on the photo the card showed, then the gym's others.
  const shownFile = image?.src.split('/').pop();
  const photos = gym ? [shownFile, ...(gym.photos ?? []).filter((f) => f !== shownFile)] : [];

  const titles = { loading: 'Loading gym', error: 'Could not load gym', notfound: 'Gym not found' };

  return (
    <main className="page">
      {/* Tab name and search-result line; the gym's own facts once it has loaded. */}
      <PageMeta
        title={`${status === 'ready' ? gym.name : titles[status]} | Nairobi gyms`}
        description={status === 'ready' ? gymDescription(gym) : undefined}
        noindex={status === 'notfound'}
      />
      {/* Facts Google can read as a business listing (address, map point, prices). */}
      {status === 'ready' && <JsonLd data={gymJsonLd(gym, image)} />}
      {/* Goes back to the same search (or saved gyms) the visitor came from. */}
      <Link className="back-link" to={back.to}>
        ← {back.label}
      </Link>

      {status === 'loading' && (
        <>
          <p role="status" className="visually-hidden">Loading gym…</p>
          <DetailSkeleton />
        </>
      )}

      {status === 'error' && (
        <div className="notice notice-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {status === 'notfound' && (
        <div className="notice">
          <h1>Gym not found</h1>
          <p>We could not find that gym. It may have been removed.</p>
        </div>
      )}

      {status === 'ready' && (
        // Laptop: the gym on the left, the enquiry form beside it. Phone: one column.
        <div className="detail-layout">
          <article className="detail">
            <div className="detail-head">
              <h1>{gym.name}</h1>
              {gym.isFeatured && <span className="badge">Featured</span>}
              {onToggleFavourite && (
                <FavouriteButton
                  gymName={gym.name}
                  isFavourite={favourites.includes(gym.id)}
                  onToggle={() => onToggleFavourite(gym.id)}
                />
              )}
            </div>
            <p className="muted detail-place">
              {gym.address}, {gym.area}, {gym.city}
            </p>
            <PhotoGallery photos={photos} gymName={gym.name} />
            <p className="detail-price">
              <span>{formatPrice(gym)} a month</span>
            </p>
            <p className="detail-text">{gym.description}</p>
            {gym.tags?.length > 0 && (
              <ul className="tags" aria-label="Tags">
                {gym.tags.map((tag) => (
                  <li key={tag}>{tagLabel(tag)}</li>
                ))}
              </ul>
            )}
          </article>
          <EnquiryForm key={slug} slug={slug} gymName={gym.name} />
        </div>
      )}

      {/* Shown while loading or failed; hidden only once we know there are none. */}
      {status === 'ready' && (similar.status !== 'ready' || similar.gyms.length > 0) && (
        <section className="similar" aria-labelledby="similar-heading">
          <h2 id="similar-heading">Similar gyms</h2>
          {similar.status === 'loading' && <p role="status">Loading similar gyms…</p>}
          {similar.status === 'error' && (
            <div className="notice notice-error" role="alert">
              <p>{similar.error}</p>
              <button type="button" onClick={() => setSimilarTry((n) => n + 1)}>
                Try again
              </button>
            </div>
          )}
          {similar.status === 'ready' && (
            <ul className="gym-grid">
              {similar.gyms.map((other) => (
                <GymCard
                  key={other.id}
                  gym={other}
                  image={gymImage(other)}
                  isFavourite={favourites.includes(other.id)}
                  onToggleFavourite={onToggleFavourite && (() => onToggleFavourite(other.id))}
                  // Keep the visitor's original search, so Back still goes there.
                  from={back.to}
                  headingLevel={3}
                />
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
