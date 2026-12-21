# Notes for Joy: Design Prompting Guide and SEO Guide

This file lists everything the two guides (received 4 Dec) ask to see, and where each item lives in the repos.
Status is updated as the work lands. Repos: `directory-app` (gym directory) and `studio-landing` (Task 1).

## Design Prompting Guide

### Gym directory redesign (sections 2-6 applied to the gym site)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Design role and one-sentence objective (who, feeling, action) | `frontend/DESIGN.md`, top | Not started |
| Palette with hex codes and where each colour is used (60/30/10) | `frontend/DESIGN.md` > Colours; tokens in `frontend/src/index.css` | Not started |
| Heading and body fonts by name, size scale, weights, line height, line length | `frontend/DESIGN.md` > Typography | Not started |
| Layout style, max width, section order | `frontend/DESIGN.md` > Layout | Not started |
| Spacing scale and space between sections | `frontend/DESIGN.md` > Spacing | Not started |
| Shape rule: radius, borders, shadows, buttons, cards | `frontend/DESIGN.md` > Shape | Not started |
| Image style; images sourced, cropped, WebP, clearly named, alt text written | `frontend/DESIGN.md` > Imagery; `CREDITS.md`; `frontend/public/images/` | Images already sourced and credited; style rules not started |
| Motion: what moves, duration, easing, reduced motion respected | `frontend/DESIGN.md` > Motion; CSS | Not started |
| Tone of copy with two example sentences | `frontend/DESIGN.md` > Tone | Not started |
| Avoid list | `frontend/DESIGN.md` > Avoid | Not started |
| One or two reference layouts, structure only | `frontend/DESIGN.md` > References | Not started |
| Questions asked and answers given (step 5) | `prompts/` | Not started |
| Screenshots at 1440, 768 and 390 px, before and after | `docs/screenshots/before/`, `docs/screenshots/after/` | Not started |
| Self-critique against DESIGN.md, fixes one at a time | `NOTES.md` > Design review; one commit per fix | Not started |

### Practice task (section 7, on `studio-landing`)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Hero and one more section redone with all five steps | `studio-landing` repo, live link in its README | Not started |
| `DESIGN.md`: final design brief | `studio-landing/DESIGN.md` | Not started |
| `/prompts` folder: every prompt, the questions asked, the answers | `studio-landing/prompts/` | Not started |
| Before and after screenshots, desktop and phone | `studio-landing/docs/screenshots/` | Not started |
| Short reflection (about five lines) | `studio-landing/README.md` > Reflection (from Dan's voice note) | Not started |

## SEO Guide

### Gym directory (section 5 findings and the 30-day plan, weeks 1-2)

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Meta description (none found) | `frontend/index.html` and per route | Not started |
| Unique title and description for every route and every gym | Per-route head tags (React 19 built-in, no new library) | Not started |
| Production address, not the long random one | README links point at the production address only | Not started |
| Pages drawn by JavaScript: check rendered page, real `<a href>` links | URL Inspection notes in `NOTES.md`; link audit | Not started |
| robots.txt and sitemap.xml with every gym page | `frontend/public/` (sitemap generated from the gym data) | Not started |
| Canonical and Open Graph tags, share image | Per-route head tags; `frontend/public/og/` | Not started |
| One h1 per page, logical headings | Checked per page, findings in `NOTES.md` | Not started |
| Not-found view marked noindex | `NotFound` page | Not started |
| Structured data (LocalBusiness on gym pages), Rich Results Test | Gym detail page; result in `NOTES.md` | Not started |
| `curl -I` for `x-robots-tag: noindex` | Output in `NOTES.md` | Not started |
| Core Web Vitals (LCP, INP, CLS) from PageSpeed Insights | `NOTES.md` > SEO | Not started |
| Search Console: URL-prefix property, HTML tag, verify, submit sitemap | `NOTES.md` > SEO, with screenshots | Not started |
| One-page note of what was found | `NOTES.md` > SEO | Not started |

### Studio landing page

| What the guide asks for | Where it will be | Status |
|---|---|---|
| Keep the title pattern; same head, robots and sitemap checks | `studio-landing` head, `public/` | Not started |
| Search Console property, verify, submit sitemap | `studio-landing/NOTES.md` | Not started |

## Not in scope yet

The SEO guide's weeks 3-4 (keyword research, first blog post, Search Console review report) and local SEO (Google Business Profile) are for later; they need a real business and a few weeks of Search Console data.
