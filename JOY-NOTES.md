# Notes for Joy: Design Prompting Guide and SEO Guide

This file lists everything the two guides (received 4 Dec) ask to see, and where each item lives in the repos.
Status is updated as the work lands. Repos: `directory-app` (gym directory) and `studio-landing` (Task 1).

## Design Prompting Guide

### Gym directory redesign (sections 2-6 applied to the gym site)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Design role and one-sentence objective (who, feeling, action) | `frontend/DESIGN.md`, top | Done (21 Dec, look B) |
| Palette with hex codes and where each colour is used (60/30/10) | `frontend/DESIGN.md` > Colours; tokens in `frontend/src/index.css` | Done (21 Dec, look B) |
| Heading and body fonts by name, size scale, weights, line height, line length | `frontend/DESIGN.md` > Typography | Done (21 Dec, look B) |
| Layout style, max width, section order | `frontend/DESIGN.md` > Layout | Done (21 Dec, look B) |
| Spacing scale and space between sections | `frontend/DESIGN.md` > Spacing | Done (21 Dec, look B) |
| Shape rule: radius, borders, shadows, buttons, cards | `frontend/DESIGN.md` > Shape | Done (21 Dec, look B) |
| Image style; images sourced, cropped, WebP, clearly named, alt text written | `frontend/DESIGN.md` > Imagery; `CREDITS.md`; `frontend/public/images/` | Images already sourced and credited; style rules in DESIGN.md > Imagery |
| Motion: what moves, duration, easing, reduced motion respected | `frontend/DESIGN.md` > Motion; CSS | Done (21 Dec, look B) |
| Tone of copy with two example sentences | `frontend/DESIGN.md` > Tone | Done (21 Dec, look B) |
| Avoid list | `frontend/DESIGN.md` > Avoid | Done (21 Dec, look B) |
| One or two reference layouts, structure only | `frontend/DESIGN.md` > References | Done (21 Dec, look B) |
| Questions asked and answers given (step 5) | `prompts/` | Done (21 Dec, look B) |
| Screenshots at 1440, 768 and 390 px, before and after | `docs/screenshots/before/`, `docs/screenshots/after/` | Before done (36 shots, light and dark); after to come |
| Self-critique against DESIGN.md, fixes one at a time | `NOTES.md` > Design review; one commit per fix | Not started |

### Practice task (section 7, on `studio-landing`)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Hero and one more section redone with all five steps | `studio-landing` repo, live link in its README | Live 22 Dec (studio-landing PR #4 merged into `main`): Hero and Services in look B "Brand book", https://studio-landing-omega.vercel.app/ |
| `DESIGN.md`: final design brief | `studio-landing/DESIGN.md` | Done (22 Dec): palette, type, layout, motion, contrast figures, avoid list |
| `/prompts` folder: every prompt, the questions asked, the answers | `studio-landing/prompts/` | Done (22 Dec): master prompt, three looks, Dan's pick ("B") word for word, final brief |
| Before and after screenshots, desktop and phone | `studio-landing/docs/screenshots/` | Done (22 Dec): before (1440 and 390) and after (1440, 768 and 390), light and dark |
| Short reflection (about five lines) | `studio-landing/prompts/04-reflection.md` | Done 22 Dec: Dan's own words, typed: "I went with b because it felt human like and had calm colors." (one line, kept as he wrote it) |

## SEO Guide

### Gym directory (section 5 findings and the 30-day plan, weeks 1-2)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Meta description (none found) | `frontend/index.html` and per route | Done (`97c5ee2`): a site-wide line in `index.html` for crawlers that skip JavaScript; each page swaps in its own |
| Unique title and description for every route and every gym | Per-route head tags (React 19 built-in, no new library) | Done (`97c5ee2`): `components/PageMeta.jsx` on every route. A gym's line is built from its area, price and tags (`lib/meta.js`), cut at 160 characters on a whole word. Tests check one tag per page and no two alike; checked in headless Chrome on 5 pages |
| Production address, not the long random one | README links point at the production address only | Partly done (`47fde34`): README names only the production address. Still the random `-gtyc` name; a clean free name (e.g. a Vercel project rename) needs Dan's Vercel account, and the old `directory-app-two` address is still live |
| Pages drawn by JavaScript: check rendered page, real `<a href>` links | URL Inspection notes in `NOTES.md`; link audit | Link audit done (`c6777f3`): every page-to-page move is a real link; "Load more gyms" was a button and is now a link to `?page=2`, so crawlers reach every gym. URL Inspection comes with Search Console (step 30-31) |
| robots.txt and sitemap.xml with every gym page | `frontend/public/`, made by `frontend/scripts/build-sitemap.mjs` before each build | Done (`96d9b93`, `0abfdf1`): sitemap lists the home page and all 46 live gyms (read from the live API, seed list as fallback); robots.txt keeps `/dashboard` and `/api/` out and names the sitemap. Tested, and served correctly by the built site |
| Canonical and Open Graph tags, share image | `frontend/index.html`, `components/PageMeta.jsx`, `frontend/public/share.jpg` | Done (`de8c867`, `4d55211`): one canonical and a full Open Graph set on every page; filtered searches point at `/`. 1200 x 630 share picture in the brief's look. WhatsApp and Facebook skip JavaScript, so they show the site-wide preview for every link; Google sees each page's own. Checked by tests and in real Chrome |
| One h1 per page, logical headings | Checked per page, findings in `NOTES.md` | Not started |
| Not-found view marked noindex | `NotFound` page and unknown gyms | Done (`9ce733b`): robots noindex on "Page not found" and "Gym not found" only, removed on leaving. Tested and checked in Chrome |
| Structured data (LocalBusiness on gym pages), Rich Results Test | Gym detail page; result in `NOTES.md` | Done (`9ce733b`): `ExerciseGym` (a LocalBusiness type) with address, map point and prices; owner-typed text escaped. Rich Results Test: 1 valid local business, only optional `telephone` missing. Screenshot `docs/screenshots/seo-rich-results-gym.jpg`; re-run on the live address after deploy |
| `curl -I` for `x-robots-tag: noindex` | Output in `NOTES.md` | Done (2026-12-22): production sends no `x-robots-tag`; recheck robots.txt and sitemap types after deploy |
| Core Web Vitals (LCP, INP, CLS) from PageSpeed Insights | `NOTES.md` > SEO | Before-deploy run done (2026-12-22): home and a gym page, phone and laptop, Performance 99-100, LCP 0.4-1.7 s, CLS 0-0.059, INP no real-user data yet (lab TBT 0 ms). Rerun after deploy |
| Search Console: URL-prefix property, HTML tag, verify, submit sitemap | `NOTES.md` > SEO, with screenshots | Done 22 Dec: verified by HTML tag, sitemap submitted, 47 pages found |
| One-page note of what was found | `NOTES.md` > SEO | Not started |

### Studio landing page

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Keep the title pattern; same head, robots and sitemap checks | `studio-landing` head, `public/` | Done on branch `seo-share-tags` (`8f6a390`, `dafab17`, `64fcbbf`): title and description kept; canonical, share tags, share picture of the real hero, sitemap.xml, robots sitemap line; `npm run check:seo` checks the build. Deploys with step 36 |
| Search Console property, verify, submit sitemap | `studio-landing/NOTES.md` | Done 22 Dec: verified by HTML tag, sitemap.xml submitted |

## Not in scope yet

The SEO guide's weeks 3-4 (keyword research, first blog post, Search Console review report) and local SEO (Google Business Profile) are for later; they need a real business and a few weeks of Search Console data.
