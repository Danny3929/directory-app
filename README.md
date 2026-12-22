# Nairobi gyms directory

[![CI](https://github.com/Danny3929/directory-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Danny3929/directory-app/actions/workflows/ci.yml)

A searchable directory of gyms in and around Nairobi. You can search by name, filter by distance from your ZIP code, tags and monthly price, save favourites, and open a page for each gym with photos, similar gyms and an enquiry form.

This is Tasks 2 and 3 of my Crepton Tech trial (Directory Search UI, then Django REST API). The React frontend in `frontend/` reads its gyms from a Django REST API in `backend/`. The gym data started as a local JSON file and is now loaded into the database with `seed_listings`.

**Case study:** [docs/CASE-STUDY.md](docs/CASE-STUDY.md) · **Architecture diagram:** [docs/architecture.svg](docs/architecture.svg) · **Demo video (2 min, captioned):** [docs/demo.mp4](docs/demo.mp4) ([captions as text](docs/demo-captions.srt))

**Live site:** https://directory-app-gtyc.vercel.app (the API is proxied through `/api`, so login cookies stay same-site). The first request after a quiet spell can take about 50 seconds because the free Render instance sleeps.

> Everything here is made up: the gym names, addresses, coordinates and prices are invented. Photos are free Unsplash photos, credited in [CREDITS.md](CREDITS.md).

## Screenshots

| Desktop | Phone (390 px) |
|---|---|
| ![Search with "fit" typed and the Weights tag on, showing 2 gyms](docs/screenshots/desktop-search-filtered.png) | ![Search page on a phone](docs/screenshots/phone-search.png) |
| ![Gym page with photo gallery and details](docs/screenshots/desktop-detail.png) | ![Gym page on a phone](docs/screenshots/phone-detail.png) |
| | ![Saved gyms page on a phone](docs/screenshots/phone-saved-gyms.png) |

### Loading, empty and error states

These screenshots were taken in Task 2 with the fake API, which waited half a second so the loading state was easy to see. With the real API, the loading state shows while the request runs, and the error state shows if the backend is stopped. You can still force the error state by opening the site with `?fail=1` in the address; **Try again** then works.

| State | Desktop | Phone |
|---|---|---|
| Loading | ![Grey loading skeletons under the search form](docs/screenshots/desktop-loading.png) | ![Grey loading skeletons on a phone](docs/screenshots/phone-loading.png) |
| Empty (nothing matches) | ![No gyms match, with a Clear search button](docs/screenshots/desktop-empty.png) | ![No gyms match on a phone](docs/screenshots/phone-empty.png) |
| Error | ![Could not load gyms, with a Try again button](docs/screenshots/desktop-error.png) | ![Error with Try again on a phone](docs/screenshots/phone-error.png) |

## What it does

- **Search box:** matches gym names and what they offer. The search runs 0.3 seconds after the last letter, or at once when you press Enter.
- **Distance:** type your ZIP code and pick 5, 10, 25 or 50 km. A gym exactly on the edge counts as inside. Without a ZIP, or with one we don't know, every gym shows. An unknown ZIP shows a "Did you mean…?" list instead of guessing.
- **Tags:** tick one or more. A gym must have **all** the ticked tags.
- **Price a month:** Min Ksh and Max Ksh, and either box can be left empty. If Min is more than Max, the page says so and shows all gyms.
- **Sort:** featured first, cheapest, or nearest. Ties go A to Z by name.
- **12 at a time:** **Load more** adds 12 more and moves keyboard focus to the first new gym. Any new search goes back to the first 12.
- **Everything is in the address.** For example `/?q=fit&tags=weights&min=2000&page=2`. A reload, the Back button or a shared link shows the same results. A broken value in the address (like `?page=abc`) falls back to the default instead of breaking the page.
- **Gym page** at `/listing/<slug>`: a photo gallery, full details, up to 3 similar gyms (most shared tags first), and an enquiry form. The form sends the message to the API, which checks it again and allows 5 per hour.
- **Saved gyms** at `/favourites`: the heart button saves a gym in this browser (`localStorage`). A saved gym that no longer exists shows a "no longer available" card.

## Run it yourself

You need [Node.js](https://nodejs.org) 22 or newer and [Python](https://www.python.org) 3.12 or newer. Start the backend first, then the frontend. Use two terminals.

### 1. Backend (Django API)

```bash
git clone https://github.com/Danny3929/directory-app.git
cd directory-app/backend
python -m venv .venv
.venv\Scripts\activate             # Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env             # Mac/Linux: cp .env.example .env
```

Open `backend/.env` and put your own secret key on the `DJANGO_SECRET_KEY` line. Make one with `python -c "import secrets; print(secrets.token_urlsafe(50))"`. Never commit `.env`. Then:

```bash
python manage.py migrate
python manage.py seed_listings     # loads the 45 gyms; safe to run twice
python manage.py createsuperuser   # optional, for the admin at /admin/
python manage.py runserver         # http://localhost:8000
```

If port 8000 is already taken on your computer, run `python manage.py runserver 8010` and set `VITE_API_URL=http://localhost:8010/api/v1` in `frontend/.env`.

Check it works: open <http://localhost:8000/api/v1/health/> (you should see `{"status": "ok", "database": "ok"}`) and <http://localhost:8000/api/v1/docs/> (Swagger page).

### 2. Frontend

```bash
cd directory-app/frontend
copy .env.example .env             # Mac/Linux: cp .env.example .env
npm install
npm run dev        # opens on http://localhost:5173
```

`VITE_API_URL` in `frontend/.env` is the address of the API. If the backend is stopped, the pages show "Could not load gyms. Please try again."

Test commands: `python -m pytest` inside `backend/` (200 tests, checked 2026-12-05) and `npm test` inside `frontend/` (363 tests, checked 2026-12-05).

Other frontend commands, all run inside `frontend/`:

| Command | What it does |
|---|---|
| `npm test` | runs all the Vitest tests once |
| `npm run lint` | checks the code with Oxlint |
| `npm run build` | makes the production files in `frontend/dist/` |
| `npm run preview` | serves that build locally |

## Backend (Task 3)

Django 6, Django REST Framework, django-filter, django-cors-headers, drf-spectacular and pytest-django. SQLite on a laptop; set `DATABASE_URL` for another database.

**Data model**

| Model | What it holds |
|---|---|
| `Tag` | name, slug. Many-to-many with `Listing` |
| `Listing` | name, slug, description, address, area, city, zip code, latitude, longitude, price min and max (whole shillings), `featured_until`, `is_published`, `owner` (empty until Task 4) |
| `ListingImage` | the gym, image, alt text, position. Deleted with its gym |
| `Enquiry` | the gym, name, email, message, `is_read`. A gym with enquiries cannot be deleted, so staff unpublish it instead |

"Featured" means `featured_until` is in the future, so nothing has to run to expire it.

**Endpoints** (all under `/api/v1/`)

| Method and path | What it does |
|---|---|
| `GET /listings/` | 12 per page, featured first, then by name. Filters: `search`, `tags`, `price_min`, `price_max`, `zip`, `ordering`, and `lat` + `lng` + `radius_km` (adds `distance_km`) |
| `GET /listings/{slug}/` | one gym with its photos and tags |
| `POST /listings/{slug}/enquiries/` | public; checked on the server; 5 per hour per IP; returns 201 |
| `GET /tags/` | all tags |
| `GET /health/` | `{"status": "ok"}` |
| `GET /schema/`, `GET /docs/` | OpenAPI file and Swagger page |

**Accounts and owner endpoints (Task 4)**

Login puts two httpOnly cookies on the browser (`gym_access`, 15 minutes; `gym_refresh`, 7 days). Anything that changes data must also send the `X-CSRFToken` header.

| Method and path | Who | What it does |
|---|---|---|
| `POST /auth/register/` | anyone | email, password, role (`visitor` or `owner`); `is_staff` is ignored |
| `POST /auth/login/` | anyone | sets the cookies; 10 tries an hour per IP; same 401 for a wrong password and an unknown email |
| `POST /auth/refresh/` | logged in | new access cookie from the refresh cookie |
| `POST /auth/logout/` | anyone | clears both cookies |
| `GET /auth/me/` | logged in | who am I, and my role |
| `GET, POST /me/listings/` | owners | my gyms; new gyms start unpublished until an admin approves them |
| `GET, PUT, PATCH, DELETE /me/listings/{id}/` | owners | another owner's gym is a 404; a gym with enquiries cannot be deleted (409 `has_enquiries`) |
| `POST /me/listings/{id}/images/` | owners | one photo: JPEG, PNG or WebP, 2 MB, checked by content, at most 5 per gym |
| `DELETE /me/listings/{id}/images/{image_id}/` | owners | removes the photo and its file |
| `GET /me/enquiries/` | owners | messages to my gyms, newest first; `?unread=1` for unread only |
| `GET /me/enquiries/{id}/` | owners | one message; another owner's is a 404 |
| `POST /me/enquiries/{id}/read/` | owners | marks it read |
| `GET /me/enquiries/unread-count/` | owners | `{"unread": N}` |

**CORS:** only the addresses in `CORS_ALLOWED_ORIGINS` may call the API from a browser, and they may send cookies. There is no `*`. Four tests send a real preflight from an allowed and an unlisted origin; switching on the allow-every-origin setting made 3 of them fail.

**Where the login token lives: httpOnly cookies, not localStorage (trade-off)**
- **Choice:** the access token (15 minutes) and refresh token (7 days) are in httpOnly cookies. The React code never sees them and the login response body holds no token.
- **Why:** if an attacker gets a script onto the page (XSS), it can read anything in `localStorage` and send it away. It cannot read an httpOnly cookie.
- **Cost:** browsers attach cookies by themselves, so another site could try to make the browser send a request (CSRF). We answer with `SameSite=Lax`, a CSRF header that every change must carry, and an exact list of allowed origins (`CORS_ALLOWED_ORIGINS`, mirrored in `CSRF_TRUSTED_ORIGINS`).
- **What still hurts:** an XSS script can still make requests as the logged-in owner while the page is open. It just cannot steal the token and use it later.
- **Also needed:** the API and the site must share a site for `SameSite=Lax` cookies to travel, and production needs HTTPS (`Secure` cookies). That is a Task 5 job.
- **Found by testing:** the first real-browser save failed on the CSRF origin check, which the 169 same-origin tests never exercised.

Only published gyms are shown. Hidden gyms give 404. Every error has the same shape, `{"error": {"code", "message", "fields"}}`, and no stack trace reaches the visitor. The distance and featured rules live in `listings/services.py`, not in the views.

**Settings (environment variables)**

| Variable | What it does |
|---|---|
| `DJANGO_SECRET_KEY` | required; the server will not start without it |
| `DJANGO_DEBUG` | `False` unless set to `True` |
| `DJANGO_ALLOWED_HOSTS` | comma-separated hosts |
| `CORS_ALLOWED_ORIGINS` | comma-separated frontend addresses |
| `DATABASE_URL` | optional; leave out to use `backend/db.sqlite3` |

**Backend tests:** `python -m pytest` inside `backend/` runs 200 tests today; the Task 3 part was 76 (enquiries 18, listings 13, seed command 9, distance and featured rules 9, models 7, settings 7, tags/health/docs 6, admin 5). They cover each filter, the distance radius, 12 per page, enquiry checks, the 5-per-hour limit, a query count limit (`django_assert_max_num_queries`), and hidden gyms. To prove they can fail, I broke the all-or-nothing seed, the hidden-gym rule and the price-overlap rule on purpose, and a test failed each time.

**Known limits**

- Search and filters still run in the browser. The API's own filters are built and tested but the pages do not use them yet.
- The limit of 5 enquiries per hour counts by IP address. Behind a proxy every visitor can look like one IP, so this needs `NUM_PROXIES` set when the API is deployed (Task 5).

## How the code is organised

```
frontend/src/
  api/listings.js     the only place that reads the data (calls the Django API; ZIP codes still come from a local file)
  data/               listings.json (45 gyms) and zips.json
  lib/                plain functions with no React: search, filters, sorting,
                      distance (geo.js), URL reading and writing (urlState.js),
                      favourites, similar gyms, form checks
  components/         GymCard, FavouriteButton, PhotoGallery, EnquiryForm
  pages/              SearchPage, DetailPage, FavouritesPage
  App.jsx             top menu and the three routes (React Router)
```

**Swappable data layer:** no page or component imports the JSON files. They all call `fetchListings`, `fetchListing(slug)`, `fetchZips`, `fetchTagCounts` and `fetchSimilarListings(slug)` in `src/api/listings.js`. In Task 3, only the inside of that file changed, to real HTTP calls (`VITE_API_URL`), and `toGym()` turns the API's snake_case fields into the shape the pages use.

The search and filter rules are plain functions in `src/lib/`, tested on their own before any screen was built.

## Tests

`npm test` output from Task 2 (19 files, 245 tests; it is now 363 with the API, accounts and billing tests, and the commands are above):

```
 RUN  v5.1.0 C:/Users/hp/crepton/directory-app/frontend

 ✓ src/lib/search.test.js (30 tests)
 ✓ src/lib/price.test.js (10 tests)
 ✓ src/lib/gymImage.test.js (13 tests)
 ✓ src/data/data.test.js (10 tests)
 ✓ src/lib/similar.test.js (8 tests)
 ✓ src/api/listings.test.js (13 tests)
 ✓ src/lib/route.test.js (6 tests)
 ✓ src/lib/urlState.test.js (20 tests)
 ✓ src/lib/enquiry.test.js (13 tests)
 ✓ src/lib/geo.test.js (5 tests)
 ✓ src/lib/tags.test.js (1 test)
 ✓ src/lib/favourites.test.js (8 tests)
 ✓ src/components/FavouriteButton.test.jsx (4 tests)
 ✓ src/components/PhotoGallery.test.jsx (7 tests)
 ✓ src/components/EnquiryForm.test.jsx (9 tests)
 ✓ src/pages/FavouritesPage.test.jsx (4 tests)
 ✓ src/pages/DetailPage.test.jsx (18 tests)
 ✓ src/App.test.jsx (17 tests)
 ✓ src/pages/SearchPage.test.jsx (41 tests)

 Test Files  19 passed (19)
      Tests  245 passed (245)
```

(Lines shortened: the timings are removed. Made with `npm test -- --reporter=tree` on 15 Nov 2026.)

The edge cases the guide asks for are covered, for example:

- **No results:** `search.test.js`, "returns an empty list when nothing matches"
- **Equal distances:** `search.test.js`, "sorts gyms A to Z by name when distances are equal, whatever the input order"
- **Missing ZIP:** `search.test.js`, "keeps the original order when the ZIP is missing (no origin)" and "does nothing without a ZIP (no origin) or without a radius"
- **Haversine:** `geo.test.js` checks known distances and rejects missing coordinates instead of returning `NaN`.

**The tests can fail.** For each new feature, the tests were written first and failed before the code existed. After the code passed, the feature was broken on purpose (for example, letting a gym list itself as similar), and the tests caught it.

## Checks done by hand

In real Chrome, at phone width (390 px) and on desktop, and on a real Android phone in the Brave browser (tested on the live site by Dan, 2026-11-06):

- **Keyboard only:** tabbing through the search, gym and saved pages, the focus frame was always visible and focus never got stuck. Load more with Enter moved focus to gym 13, and "Back to search" brought back all 24 gyms.
- **Reload and shared links:** 11 different addresses (filters, `?page=3`, a broken page number, Min above Max, an unknown ZIP, no results, a load error, a missing gym, a missing page) each looked the same after a reload. None of them scrolled sideways.
- **Live site:** the home page, `?q=yoga`, `?zip=abc` and a photo file all return 200 on the production address https://directory-app-gtyc.vercel.app (rechecked 2026-12-22 by request only; first checked 2026-11-20 on an older address that is no longer the one to use).
- **Screen reader data (2026-11-20):** I printed the accessibility tree Chrome gives a screen reader for the search, gym and saved pages (a small script kept outside this repo). Every box has a label, filter and save buttons say on or off, the result count is announced politely, photos have descriptions, and the enquiry form is a named region. One problem, since fixed: on the search page the headings jumped from level 1 to level 3; they now go 1, 2, and 3 under Similar gyms.
- **Narrator check (2026-11-20, partly done):** Windows Narrator read the search page in Chrome while I recorded it and transcribed the recording. It announced every label, the control types (edit, combo box, toggle button) and the tag counts. Dan listened and found the pacing slightly off but clear. Covered only the search form and tags (first 14 Tab stops). A transcript can miss words: "Within" and "Beginner" did not appear in it, so that is unconfirmed.
- **Not checked yet:** Narrator or NVDA on the gym cards, save buttons, gym detail page and saved page.

## Accessibility problems found and fixed

- **Tab title:** every page's browser tab said "frontend", left over from the starter template. Each page now has its own title, like "Flexline Fitness | Nairobi gyms". Found during the keyboard and reload check.
- **Missing headings:** the "Page not found" and "Gym not found" screens had no main heading, so screen-reader users jumping by heading found nothing. Both have one now.
- **Wrong label on the distance box:** with an unknown ZIP, the switched-off box still said "5 km", as if a filter was on. It now says "Any distance". Spotted on a phone screenshot.
- More in [NOTES.md](NOTES.md).

## Explain-it

_My own answers, in my own words._

**1. What happens, step by step, from typing in the search box to the results changing?**

> When I type, the page waits a short moment (0.3 seconds) before doing anything, so it is not searching after every single letter. I learned this is called a "debounce". After the wait, my text gets put in the address bar at the top (the bit that looks like `?q=`). Then the page looks at that address to work out which gyms to show. I still find it odd that the address is what drives the results, but that is how it works.

**2. How does the haversine formula work in plain English? What is its accuracy limit?**

> Haversine is a way to find the distance between two spots on Earth. You give it two points, like where you are standing and where you want to go, and it tells you how far apart they are along the curve of the ground. I don't know all the fancy maths or map words yet. The way I picture it: if you drew a straight line through the Earth like a tunnel, that would be shorter. Haversine doesn't do the tunnel. It follows the roundness of the planet, like stretching a string over a globe. Maps, GPS and location apps use it so they don't pretend the world is flat. Its limit, as far as I understand it: it pretends the Earth is a perfect ball, but it is actually a bit squashed. So the answer is an estimate of the straight line between two points, not the distance you would drive on roads. For gyms only a few km apart, the mistake is very small.

**3. Why keep filter state in the URL instead of component state?**

> So that if I reload the page, press Back, or send the link to a friend, they see the same search. If the filters were only kept in React's memory (what I think is called "state"), they would disappear every time the page reloaded, and a shared link would just show everything.

**4. Why does keyboard focus move to the first new gym after Load more?** (my own extra question)

> Focus is where the keyboard is "pointing" on the page. Someone using only a keyboard or a screen reader cannot see the new gyms appear, so if focus stayed on the button they would not know anything changed. Moving it to the first new gym takes them straight there.

### Task 3 questions

_Picked from multiple-choice cards, as Joy allowed, then written up in my words._

**5. What is an N+1 query? Show where one could have happened in your code and how you avoided it.**

> N+1 means one query to get the list of gyms, then one more query for every gym to get its tags and photos. So 12 gyms would be about 25 queries instead of a few. It could have happened in `GET /listings/`. I avoided it with `prefetch_related("tags", "images")`, which loads all the tags and photos for the page in one go. A test checks the list page uses 4 queries at most.

**6. What is the difference between a serializer and a viewset? Why are they separate?**

> The serializer decides what a gym looks like as JSON, and it checks data coming in, like an enquiry's email. The viewset decides which URLs exist, who can call them, and which gyms to fetch (only published ones). They are separate so each does one job: I can change the JSON shape without touching the URLs, and use the same serializer in more than one place.

**7. Why throttle the enquiry endpoint, and what could still go wrong?**

> Anyone can send an enquiry without logging in, so a bot could flood gym owners with thousands of messages. The limit is 5 per hour per IP address. What can still go wrong: a spammer with many IP addresses gets around it; people sharing one IP (an office, or every visitor behind a proxy until `NUM_PROXIES` is set in Task 5) can block each other; and 5 spam messages an hour still get through.

**8. (my own extra question) Why are a gym's tags many-to-many, but its photos one-to-many?**

> One tag, like "weights", belongs to many gyms, and one gym has many tags, so both sides have many: many-to-many. A photo belongs to only one gym, so that is one-to-many, and when a gym is deleted its photos go with it.

### Task 5 questions

_Spoken on my phone (keyboard microphone) on 2026-12-22, lightly tidied._

**9. Why is the "payment successful" page not proof of payment?**

> Anyone can just type in the payment successful link without paying, or close the page too early. The only real proof is a secret, signed message sent straight from Stripe to our server (the webhook).

**10. What does "idempotent" mean, and what would go wrong without it?**

> Idempotent means doing something twice gives the same result as doing it once. Stripe sometimes sends the same receipt twice, so without this, a gym might accidentally get an extra free month.

**11. Two things you would change before taking real money.**

> Before taking real money, I'd set up refunds, lock down the live keys, pay for hosting that stays awake, and turn on error alerts.

## What the AI got wrong

I built this with an AI assistant. Here is where it went wrong and how I noticed. The full list is in [NOTES.md](NOTES.md).

- It said Task 2 only needed a README and a deploy. When we checked against every line of the guide, the radius, tag and price filters, debounce, 12 per page, React Router pages, gallery, similar gyms, enquiry form and Favourites page were all still missing.
- It first used `#/gym/3` style addresses instead of the React Router routes the guide asks for.
- On a 390 px phone, the Max price box ran off the right edge of the screen. We spotted it on a screenshot.
- Its first skeleton test looked for the "Loading gyms…" words to be gone, but they stay for screen readers (hidden on screen). The test was wrong, not the page.
- Its first version of Similar gyms hid the whole section while reloading after "Try again", which lost keyboard focus. A test caught it.

## Known limits

- Coordinates and prices are invented and were not checked on a map.
- Each gym has its own card photo, but the gallery photos are shared stock photos. Task 4's uploads will fix this.
- Distance is "as the crow flies", not by road.

## Task 5: boosts, deployment and secrets

Owners can pay (Stripe **test mode** only) to feature a gym for 30 days. Featured gyms show a badge and sort first.

- **Live backend:** https://directory-api-pbs2.onrender.com (health check: `/api/v1/health/`)
- **Live frontend:** https://directory-app-gtyc.vercel.app
- **Tested live on 2026-12-02 (Stripe test mode, card 4242):** one boost of "Moss Retest Gym". The success page said "waiting for Stripe" until the server confirmed. Stripe showed the `checkout.session.completed` delivery to the Render webhook as Delivered with HTTP 200. The gym's `is_featured` became true until 1 Jan 2027. The billing history page lists the boost as Paid, Ksh 500.
- Database: PostgreSQL on Neon since 2026-12-22 (moved from Render's free database, which Render deletes on 31 Dec 2026).

Only a signature-verified Stripe webhook marks a boost as paid. The success page only asks the server and never decides by itself. The webhook ignores event IDs it has already handled, so a repeat cannot extend a boost twice.

### Environment variables (names only, never values)

| Name | Where | What it is for |
|---|---|---|
| `DJANGO_SECRET_KEY` | backend | Django signing key |
| `DJANGO_DEBUG` | backend | `False` on any server |
| `DJANGO_ALLOWED_HOSTS` | backend | Hostnames Django answers to |
| `CORS_ALLOWED_ORIGINS` | backend | Frontend addresses allowed to call the API (also used for CSRF) |
| `DATABASE_URL` | backend | PostgreSQL on the server; SQLite if left out |
| `STRIPE_SECRET_KEY` | backend | Stripe **test** key; live keys stop the server starting |
| `STRIPE_WEBHOOK_SECRET` | backend | Checks the Stripe webhook signature |
| `FRONTEND_URL` | backend | Where Stripe sends owners back after paying |
| `DJANGO_HTTPS` | backend, server only | HTTPS redirect, HSTS, proxy header |
| `NUM_PROXIES` | backend, server only | Proxies in front of Django, for rate limits |
| `CLOUDINARY_URL` | backend, server only | Photo storage in the cloud |
| `VITE_API_URL` | frontend | API address the frontend calls |

### Secret scan of the git history

Re-checked on 2026-12-02 across all 123 commits on all branches, with the values hidden in the output. Matches were only the code that rejects live keys, its test (a made-up `sk_live_` plus `x` padding) and this README text; no real key, `whsec_` secret or Cloudinary URL. Only the two `.env.example` files were ever committed and are the only `.env` files tracked now. Earlier check, 2026-11-20 across 116 commits: no `sk_live_`, `rk_live_` or real `whsec_` strings and no committed `.env` files. Only `backend/.env.example` and `frontend/.env.example` were ever added (names, no values). The `sk_test_fake` and `whsec_test_fake` strings in the tests are made-up values, marked `# allow-commit-check`. Command used: `git log --all -p -G"(sk_test_|whsec_|rk_live|AKIA)"`.
