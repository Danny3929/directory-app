import { useLayoutEffect } from 'react';
import { DEFAULT_DESCRIPTION, canonicalUrl, clip } from '../lib/meta.js';

// Finds the head tag (or makes it once) and sets one attribute on it.
function headTag(selector, create) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = create();
    document.head.append(tag);
  }
  return tag;
}

const metaTag = (attr, key) =>
  headTag(`meta[${attr}="${key}"]`, () => {
    const tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    return tag;
  });

// Names the page for the browser tab, search results and shared links.
// - title: React 19 moves this <title> into the page head by itself.
// - description, canonical link and share tags (og:...): index.html already
//   holds one of each, so crawlers and chat apps that skip JavaScript still see
//   the site-wide set. This changes the text of those same tags rather than
//   adding second copies, and puts the site-wide text back when the page closes.
// - canonical: the page's official address. Defaults to the address in the
//   browser without its ?search part; a page can pass its own (search uses "/").
// - noindex: for pages that must never show in search results ("page not
//   found", a gym that does not exist). The app answers every address with
//   status 200, so this tag is what tells Google "not a real page".
export default function PageMeta({ title, description, canonical, noindex = false }) {
  useLayoutEffect(() => {
    if (!noindex) return undefined;
    const tag = metaTag('name', 'robots');
    tag.setAttribute('content', 'noindex');
    return () => tag.remove();
  }, [noindex]);

  // Layout effect: the tags change in the same step as the <title>, so a crawler
  // (or a test) never sees a new title next to the last page's description.
  useLayoutEffect(() => {
    const text = clip(description || DEFAULT_DESCRIPTION);
    const url = canonicalUrl(canonical ?? window.location.pathname);
    const tags = [
      [metaTag('name', 'description'), 'content', text],
      [metaTag('property', 'og:description'), 'content', text],
      [metaTag('property', 'og:title'), 'content', title],
      [metaTag('property', 'og:url'), 'content', url],
      [headTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' })), 'href', url],
    ];
    const before = tags.map(([tag, attr]) => tag.getAttribute(attr));
    for (const [tag, attr, value] of tags) tag.setAttribute(attr, value);
    return () => {
      tags.forEach(([tag, attr], i) => (before[i] == null ? tag.removeAttribute(attr) : tag.setAttribute(attr, before[i])));
    };
  }, [title, description, canonical]);

  return <title>{title}</title>;
}
