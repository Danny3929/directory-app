// A heart toggle. It is a real <button>, so Enter and Space work with no extra code.
// The label stays "Save <gym>" and aria-pressed carries the on/off state, so screen
// readers say "Save Baobab Barbell, toggle button, pressed".
export default function FavouriteButton({ gymName, isFavourite, onToggle }) {
  return (
    <button
      type="button"
      className="fav-button"
      aria-pressed={isFavourite}
      aria-label={`Save ${gymName}`}
      onClick={onToggle}
    >
      {/* Filled heart when saved, outline when not: the shape changes, not only the colour. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" focusable="false">
        <path
          d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.7Z"
          fill={isFavourite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
