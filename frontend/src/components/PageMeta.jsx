import { useEffect } from 'react';
import { DEFAULT_DESCRIPTION, clip } from '../lib/meta.js';

// Names the page for the browser tab and for search results.
// - title: React 19 moves this <title> into the page head by itself.
// - description: index.html already holds one <meta name="description"> (so
//   crawlers that skip JavaScript still see a description). This changes the
//   text of that same tag rather than adding a second one, and puts the
//   site-wide text back when the page closes.
export default function PageMeta({ title, description }) {
  useEffect(() => {
    let tag = document.head.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.append(tag);
    }
    tag.content = clip(description || DEFAULT_DESCRIPTION);
    return () => {
      tag.content = DEFAULT_DESCRIPTION;
    };
  }, [description]);

  return <title>{title}</title>;
}
