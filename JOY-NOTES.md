# Notes for Joy: Design Prompting Guide, SEO Guide and Task 5

This file lists everything the two guides (received 4 Dec) and Task 5 ask to see, where each item lives, and who did what.
Repos: `directory-app` (gym directory, Tasks 2-5) and `studio-landing` (Task 1 and the practice task).

## Links

| What | Where |
|---|---|
| Gym directory, live | https://directory-app-gtyc.vercel.app/ |
| Gym directory, repo | https://github.com/Danny3929/directory-app |
| Design refresh and SEO, pull request | https://github.com/Danny3929/directory-app/pull/8 (merged into `task-5-payments`, which production builds from) |
| Backend API, live | https://directory-api-pbs2.onrender.com/api/v1/ (Render, database on Neon, photos on Cloudinary) |
| Studio landing (practice task), live | https://studio-landing-omega.vercel.app/ |
| Studio landing, repo and pull request | https://github.com/Danny3929/studio-landing, PR #4 (merged into `main`) |
| Case study (Task 5) | `docs/CASE-STUDY.md` |
| Architecture diagram | `docs/architecture.svg` |
| Demo video, 2 minutes, captioned | `docs/demo.mp4`, captions as text in `docs/demo-captions.srt` |
| Explain-it answers | `README.md` > Explain-it (Task 5 questions 9 to 11 at the end) |
| Design brief | `frontend/DESIGN.md`; prompts and answers in `prompts/` |
| Everything found along the way (AI mistakes, accessibility, bugs) | `NOTES.md`, short version in "Summary: design refresh and SEO" |

## Screenshots

Before and after, same pages, same sizes (1440, 768 and 390 px wide), light and dark: 36 before shots in `docs/screenshots/before/`, 36 after shots in `docs/screenshots/after/` (taken from the live site on 22 Dec). Pages: search, a gym page (Acacia Athletics), saved gyms, log in, sign up, not found.

Search page on a laptop, before (left) and after (right):

![Search page before and after](docs/screenshots/compare-search-1440.png)

Gym page on a phone, before (left) and after (right):

![Gym page on a phone, before and after](docs/screenshots/compare-detail-390.png)

Other screenshots Joy may want:
- Loading, empty and error states, laptop and phone: `docs/screenshots/desktop-*.png`, `phone-*.png`
- Google Rich Results Test on a gym page: `docs/screenshots/seo-rich-results-gym.jpg`
- PageSpeed Insights, gym page on a phone (before deploy): `docs/screenshots/seo-pagespeed-gym-mobile-before.jpg`
- A paid boost confirmed by the Stripe webhook (local, test card 4242): `docs/boost-local-confirmed.jpg`
- Studio landing before and after: `studio-landing/docs/screenshots/before/` and `after/`

## Who did what

The building was done by Moss, Dan's AI assistant (Claude), working from plans that Dan approved step by step. Dan made the choices and gave the answers in his own words.

**Dan**
- Chose the gym site's look (B, "neighbourhood guide") from three options, and the studio's look (B, "brand book") from three, with his reason: "I went with b because it felt human like and had calm colors."
- Approved each plan, every push and merge, and the removal of the old `directory-app-two` address.
- Chose Neon as the new free database when Render's free one was due to be deleted.
- Signed in to Google (Search Console), Neon, Render and Vercel himself; Moss never typed his passwords.
- Gave the Task 5 Explain-it answers in his own words (spoken on his phone, lightly tidied: "your server" became "our server", "(the webhook)" added).
- Logged in on the live gym site on his phone and saved a gym (22 Dec 2026), confirming accounts work on the new Neon database. (Saved gyms are kept on the device; the login is the part that reads the database.)

**Moss (AI)**
- Wrote the design brief from Dan's pick, the prompts record, and all the code changes: tokens, every page restyled, motion, contrast fixes, tests.
- Took the before and after screenshots, critiqued the result against the brief and fixed three departures (one commit each).
- Did the SEO work, set up both Search Console properties in Dan's browser, and ran PageSpeed and the Rich Results Test.
- Moved the database from Render to Neon and checked every table row for row.
- Ran the local Stripe end-to-end test, wrote the case study, drew the architecture diagram and recorded the demo video.
- Logged its own mistakes in `NOTES.md` > Summary > AI mistakes.

## Design Prompting Guide

### Gym directory redesign (sections 2-6 applied to the gym site)

| What the guide asks for | Where it is | Status |
|---|---|---|
| Design role and one-sentence objective (who, feeling, action) | `frontend/DESIGN.md`, top | Done (21 Dec, look B) |
| Palette with hex codes and where each colour is used (60/30/10) | `frontend/DESIGN.md` > Colours; tokens in `frontend/src/index.css` | Done (21 Dec, look B) |
| Heading and body fonts by name, size scale, weights, line height, line length | `frontend/DESIGN.md` > Typography | Done (21 Dec, look B) |
| Layout style, max width, section order | `frontend/DESIGN.md` > Layout | Done (21 Dec, look B) |
| Spacing scale and space between sections | `frontend/DESIGN.md` > Spacing | Done (21 Dec, look B) |
| Shape rule: radius, borders, shadows, buttons, cards | `frontend/DESIGN.md` > Shape | Done (21 Dec, look B) |
| Image style; images sourced, cropped, WebP, clearly named, alt text written | `frontend/DESIGN.md` > Imagery; `CREDITS.md`; `frontend/public/images/` | Done: photos sourced and credited, cropped WebP with alt text |
| Motion: what moves, duration, easing, reduced motion respected | `frontend/DESIGN.md` > Motion; CSS | Done (21 Dec, look B); reduced motion turns off photo zoom, button press and smooth scrolling |
| Tone of copy with two example sentences | `frontend/DESIGN.md` > Tone | Done (21 Dec, look B) |
| Avoid list | `frontend/DESIGN.md` > Avoid | Done (21 Dec, look B) |
| One or two reference layouts, structure only | `frontend/DESIGN.md` > References | Done (21 Dec, look B) |
| Questions asked and answers given (step 5) | `prompts/` | Done (21 Dec, look B) |
| Screenshots at 1440, 768 and 390 px, before and after | `docs/screenshots/before/`, `docs/screenshots/after/` | Done: 36 before, 36 after (live site, 22 Dec), light and dark; two side-by-side pictures above |
| Self-critique against DESIGN.md, fixes one at a time | `NOTES.md` > "after screenshots and critique" | Done (22 Dec): three departures fixed, one commit each (`346f029` tags, `8b1a9da` prices, `e44e00e` phone top bar); one brief line corrected instead of the page |

### Practice task (section 7, on `studio-landing`)

| What the guide asks for | Where it is | Status |
|---|---|---|
| Hero and one more section redone with all five steps | `studio-landing` repo, live link in its README | Live 22 Dec (studio-landing PR #4 merged into `main`): Hero and Services in look B "Brand book", https://studio-landing-omega.vercel.app/ |
| `DESIGN.md`: final design brief | `studio-landing/DESIGN.md` | Done (22 Dec): palette, type, layout, motion, contrast figures, avoid list |
| `/prompts` folder: every prompt, the questions asked, the answers | `studio-landing/prompts/` | Done (22 Dec): master prompt, three looks, Dan's pick ("B") word for word, final brief |
| Before and after screenshots, desktop and phone | `studio-landing/docs/screenshots/` | Done (22 Dec): before (1440 and 390) and after (1440, 768 and 390), light and dark |
| Short reflection (about five lines) | `studio-landing/prompts/04-reflection.md` | Done 22 Dec: Dan's own words, typed: "I went with b because it felt human like and had calm colors." (one line, kept as he wrote it) |

## SEO Guide

### Gym directory (section 5 findings and the 30-day plan, weeks 1-2)

| What the guide asks for | Where it is | Status |
|---|---|---|
| Meta description (none found) | `frontend/index.html` and per route | Done (`97c5ee2`): a site-wide line in `index.html` for crawlers that skip JavaScript; each page swaps in its own |
| Unique title and description for every route and every gym | Per-route head tags (React 19 built-in, no new library) | Done (`97c5ee2`): `components/PageMeta.jsx` on every route. A gym's line is built from its area, price and tags (`lib/meta.js`), cut at 160 characters on a whole word. Tests check one tag per page and no two alike |
| Production address, not the long random one | README links point at the production address only | Partly done (`47fde34`): README names only the production address, and the old `directory-app-two` address was removed after Dan's OK (now 404). Still the random `-gtyc` name; a clean name needs a Vercel project rename or a domain |
| Pages drawn by JavaScript: check rendered page, real `<a href>` links | Link audit and URL Inspection in `NOTES.md` | Done (`c6777f3`): every page-to-page move is a real link; "Load more gyms" is now a link to `?page=2`, so crawlers reach every gym. Search Console found all 47 sitemap pages. Limit: chat apps (WhatsApp, Facebook) only see the site-wide preview |
| robots.txt and sitemap.xml with every gym page | `frontend/public/`, made by `frontend/scripts/build-sitemap.mjs` before each build | Done (`96d9b93`, `0abfdf1`): sitemap lists the home page and all 46 live gyms; robots.txt keeps `/dashboard` and `/api/` out and names the sitemap |
| Canonical and Open Graph tags, share image | `frontend/index.html`, `components/PageMeta.jsx`, `frontend/public/share.jpg` | Done (`de8c867`, `4d55211`): one canonical and a full Open Graph set on every page; filtered searches point at `/`. 1200 x 630 share picture in the brief's look |
| One h1 per page, logical headings | Checked on the live site, 22 Dec | Done: search, gym page, saved gyms, log in, sign up and both not-found pages each have exactly one h1, and no level is skipped (gym page: h1, h2, h3). A test guards the gym page's order |
| Not-found view marked noindex | `NotFound` page and unknown gyms | Done (`9ce733b`): robots noindex on "Page not found" and "Gym not found" only, removed on leaving |
| Structured data (LocalBusiness on gym pages), Rich Results Test | Gym detail page; result in `NOTES.md` | Done (`9ce733b`): `ExerciseGym` (a LocalBusiness type) with address, map point and prices; owner-typed text escaped. Rich Results Test: 1 valid local business, only optional `telephone` missing. Screenshot `docs/screenshots/seo-rich-results-gym.jpg` |
| `curl -I` for `x-robots-tag: noindex` | Output in `NOTES.md` | Done (22 Dec): production sends no `x-robots-tag` |
| Core Web Vitals (LCP, INP, CLS) from PageSpeed Insights | `NOTES.md` > SEO | Done before deploy (22 Dec): home and a gym page, phone and laptop, Performance 99-100, LCP 0.4-1.7 s, CLS 0-0.059, INP no real-user data yet (lab TBT 0 ms) |
| Search Console: URL-prefix property, HTML tag, verify, submit sitemap | `NOTES.md` > SEO | Done 22 Dec: verified by HTML tag, sitemap submitted, 47 pages found |
| One-page note of what was found | `NOTES.md` > "Summary: design refresh and SEO (Joy's two guides)" | Done 22 Dec: what changed, AI mistakes, accessibility and SEO findings, open bugs |

### Studio landing page

| What the guide asks for | Where it is | Status |
|---|---|---|
| Keep the title pattern; same head, robots and sitemap checks | `studio-landing` head, `public/` | Done and live: title and description kept; canonical, share tags, share picture, sitemap.xml, robots sitemap line; `npm run check:seo` checks the build |
| Search Console property, verify, submit sitemap | `studio-landing/NOTES.md` | Done 22 Dec: verified by HTML tag, sitemap.xml submitted |

## Task 5 items

| What the task asks for | Where it is | Status |
|---|---|---|
| Case study, 600-900 words | `docs/CASE-STUDY.md` | Done (22 Dec) |
| Architecture diagram | `docs/architecture.svg` (database box shows Neon) | Done (22 Dec) |
| Explain-it answers in Dan's own words | `README.md` > Explain-it > Task 5 questions | Done (22 Dec): spoken by Dan, lightly tidied as noted above |
| Two-minute demo video with captions | `docs/demo.mp4`, `docs/demo-captions.srt` | Done (22 Dec): 1 min 57 s; search, filters, gym page, saving, enquiry form, owner boost paid with Stripe test card 4242 and confirmed only by the webhook |
| Payment proved only by a signed, idempotent webhook | `NOTES.md` > Task 5 steps 37-38 | Done: fake or missing signature answers 400; a repeated event changes nothing |

## Not done yet, said plainly

- A full listening pass with a screen reader (NVDA or Narrator) on the gym and owner pages.
- The site still runs on the random Vercel name (`directory-app-gtyc`).
- The SEO guide's weeks 3-4 (keyword research, first blog post, Search Console review report) and local SEO (Google Business Profile): they need a real business and a few weeks of Search Console data.
