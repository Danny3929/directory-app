# 01 · Brief facts (Design Prompting Guide, steps 1-2)

Facts taken from the existing site, its data and the task guide, so they did not need asking again.

**Role:** You are a senior UI/UX designer and front-end engineer. You care about hierarchy, whitespace, typography, accessibility and restraint, and you push back on generic choices.

**Objective:** Design a gym directory for people in Nairobi who want a gym near home or work. It should feel trustworthy and easy, and get them to open a gym's page and send an enquiry.

| Fact | Value | Source |
|---|---|---|
| Content | 45 gyms in 10 areas (Kilimani, Kileleshwa, Lavington, Westlands and Upper Hill have 7 each) | `frontend/src/data/listings.json` |
| Most common tags | classes, weights, strength, beginner, yoga, pilates, outdoor, personal training, early hours, boxing | same |
| Main action | Open a gym page, then send an enquiry (secondary: save to favourites) | Task 2 and 3 specs |
| Owner side | Dashboard, gym form, photo manager, enquiries, billing, boost (Stripe test mode) | `frontend/src/App.jsx` routes |
| Devices | Phone first (390 px), then 768 and 1440 px | Design guide section 6 |
| Images | 48 Unsplash photos, already cropped to WebP and credited | `CREDITS.md` |
| Tech | React 19 + Vite, plain CSS with tokens in `index.css`, no new libraries without asking | `frontend/package.json` |
| Accessibility | Text 4.5:1, UI 3:1, 44 px touch targets, reduced motion respected, light and dark | Current tokens and README |

**Avoid list (all three directions):** purple-to-blue gradients, glowing blobs, emojis as decoration, three identical cards in a row, centred-everything layouts, soft shadows on everything, filler copy ("Welcome to our platform"), all-caps eyebrow labels, cream with terracotta, black with an acid-green accent.
