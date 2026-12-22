import { safeJsonLd } from '../lib/meta.js';

// Structured data for search engines: a <script type="application/ld+json">.
// The text comes from safeJsonLd, which escapes "<", so an owner-typed gym name
// like "</script><script>..." can never end the tag and run as code.
export default function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(data) }} />;
}
