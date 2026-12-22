// Grey placeholders shown while gyms load. They are only decoration, so the
// wrapper is aria-hidden; the page adds one real "Loading…" message for screen readers.

// One grey card shaped like a GymCard (photo, title, two text lines).
export function GymCardSkeleton() {
  return (
    <li className="card card-skeleton">
      <div className="skeleton skeleton-photo" />
      <div className="skeleton skeleton-line skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-short" />
    </li>
  );
}

// The list of grey cards for the search page.
export function GymGridSkeleton({ count = 12 }) {
  return (
    <ul className="gym-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <GymCardSkeleton key={i} />
      ))}
    </ul>
  );
}

// Grey tiles that hold the place of "Browse by area" while gyms load, so the
// filters and results do not jump down when the real row appears (layout shift).
export function AreaRowSkeleton({ count = 5 }) {
  return (
    <section className="areas" aria-hidden="true">
      <div className="skeleton skeleton-line skeleton-heading" />
      <ul className="area-row">
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <div className="skeleton skeleton-area" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line skeleton-short" />
          </li>
        ))}
      </ul>
    </section>
  );
}

// A grey block for the detail page: a photo and a few lines.
export function DetailSkeleton() {
  return (
    <div className="detail-skeleton" aria-hidden="true">
      <div className="skeleton skeleton-photo" />
      <div className="skeleton skeleton-line skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-short" />
    </div>
  );
}
