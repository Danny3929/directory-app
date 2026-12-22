# Case study: Nairobi Gyms

**Live site:** https://directory-app-gtyc.vercel.app · **Live API:** https://directory-api-pbs2.onrender.com/api/v1/health/ · **Code:** this repo · **Demo video:** _added in the next step_

Dan's Crepton Tech trial, Tasks 2 to 5. Built with an AI assistant (Moss, running Claude). Dan made the product and design choices, and the AI wrote most of the code and these notes. The decisions below are Dan's, and where his own words were recorded they are quoted.

## The problem

Finding a gym in Nairobi usually means scrolling through social media posts and WhatsApp groups for prices and opening hours. Nairobi Gyms is a searchable directory: visitors filter 46 gyms by area, distance, tags and monthly price, save favourites and send an enquiry. Gym owners list their gyms, read the enquiries and pay to have a gym featured. All the gyms and data are invented.

## Architecture

![Architecture: browser, Vercel React site, Django API on Render, Neon PostgreSQL, Cloudinary photos, Stripe checkout and webhook](architecture.svg)

React 19 on Vercel (which also proxies `/api`), Django 6 + REST Framework on Render, PostgreSQL on Neon in the same region, photos on Cloudinary (Render wipes its disk on deploy), Stripe Checkout in test mode, and GitHub Actions running tests, lint and a build on every pull request.

## Three decisions and the alternatives we rejected

**1. Login tokens in an httpOnly cookie, not localStorage.** In Dan's words: *"it keeps the token hidden from JavaScript, which seems much safer if an injection bug ever gets into the app … I'd rather handle that extra setup than risk having a token stolen."* We rejected localStorage: it is easier to use, but any injected script can read it. The cost was CSRF protection (`SameSite=Lax` plus Django's CSRF token). A cookie also breaks when the site and the API are on different domains, so Vercel proxies `/api` and the browser sees a single site.

**2. Only the Stripe webhook proves a payment.** The success page could have marked the gym as featured, but anyone can type that URL. Instead, the success page only asks the server and shows "waiting for Stripe". The webhook checks Stripe's signature, records every event id in a table and ignores repeats, so a retried event can't add 30 more days. The checkout endpoint looks only in the owner's own gyms, so another owner's gym id returns 404. The price comes from settings, never from the request.

**3. Moving the database to Neon instead of renewing it on Render.** Render deletes free databases after 30 days, and ours was due to go on 31 Dec 2026. Dan picked Neon (free, no expiry) over a new free Render database, which would have meant moving again in January, and over Render's paid plan (about $7 a month). We built the tables on Neon from the same 22 migrations and copied every row in one transaction. Before switching the live server, we checked that all 18 tables matched.

## The three hardest bugs

**1. Saving a gym failed in a real browser while 169 tests passed.** The first save from Chrome returned "CSRF check failed". Django compares the browser's `Origin` header with the hosts it trusts, and the React app runs on a different address. Django's test client sends no `Origin` header, so every test passed. Testing with two owners in two Chrome profiles found it. Fix: trusted CSRF origins follow the allowed CORS origins, with a test that fails without that line. The rule since then: a write feature isn't checked until a real browser on another address has done it.

**2. CI failed at `npm ci` on its first run.** The lockfile was made on Windows and was missing two packages (`@emnapi/core`, `@emnapi/runtime`) that Linux needs, so the install passed on Windows and failed only on GitHub's Linux machine. Reading the log needed a login, so we wrote npm's own error into the run's annotations and saw it there. Fix: regenerate the lockfile.

**3. New gyms failed to save on the live site.** The seed command loaded gyms with fixed ids, but PostgreSQL's id counter still started at 1, so the next new gym got an id that already existed. Fix: reset the id counters after seeding, with two tests. The same step was needed again when the data moved to Neon.

## How AI was used

AI wrote most of the code, the tests and the documentation. It saved the most time on repetitive work: serializers, permission tests, the restyled CSS and the SEO tags. It also misled us: it called Task 2 nearly done with about ten required features missing, pinned GitHub Actions versions three majors out of date, treated Stripe 17 events as Python dicts (a crash), and ran a Stripe test against the wrong test account. What we learned to check: compare the work line by line against the task guide, break each feature once to prove its test can fail, look up package versions instead of trusting memory, and test in a real browser on a real address. Each mistake is logged in `NOTES.md`.

## What we would build next

- An owner analytics view: enquiries per week and views per gym.
- A Playwright end-to-end test covering sign up, creating a gym and a test-mode boost.
- Before handling real money: refunds and disputes from Stripe webhooks, a lock on the gym row when a boost is applied, Sentry error tracking, and a custom domain with HSTS preload.
- A full NVDA screen-reader pass (only automated checks so far).
