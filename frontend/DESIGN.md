---
name: nairobi-gyms
description: Neighbourhood guide. A warm, photo-led gym directory for Nairobi on a white canvas, with one jacaranda purple for every action. Browse by area first, then filters, then gyms.
references: Airbnb DESIGN.md (palette discipline, pill search, photo-first cards, one shadow), Apple web principles (restraint, one accent for actions, type does the work)
colors:
  light:
    canvas: "#FFFFFF"        # 60 %: page floor
    surface: "#F7F7F7"       # quiet bands, disabled fields, skeletons
    ink: "#222222"           # 30 %: text, headings, borders of chosen chips
    muted: "#6A6A6A"         # secondary text (5.4:1 on canvas)
    hairline: "#DDDDDD"      # card and field dividers (decorative only)
    control-border: "#8A8A8A" # input and chip outlines (3.45:1, meets 3:1 for UI)
    accent: "#6B3FA0"        # 10 %: jacaranda; buttons, links, chosen filters, focus ring
    accent-hover: "#57318A"
    on-accent: "#FFFFFF"     # 7.4:1 on accent
    accent-soft: "#F4EFFA"   # chosen chip fill
    accent-soft-text: "#4A2A73" # 9.9:1 on accent-soft
    danger: "#C13515"        # 5.5:1
    warn: "#8A5A00"          # 5.9:1
  dark:
    canvas: "#161419"
    surface: "#211E26"
    ink: "#F2F0F5"           # 16:1
    muted: "#B4ADBD"         # 8.4:1
    hairline: "#3A3540"
    control-border: "#857D8F" # 4.6:1
    accent: "#C9AEF0"        # 9.4:1
    accent-hover: "#DCC9F6"
    on-accent: "#161419"
    accent-soft: "#2A2236"
    accent-soft-text: "#E3D6F7" # 11:1
    danger: "#FF9B85"
    warn: "#F0C060"
typography:
  family: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
  scale: { xs: 13px, sm: 14px, md: 16px, lg: 20px, xl: 28px, 2xl: 40px }
  weights: { body: 400, label: 600, heading: 700 }
  line-height: { body: 1.5, heading: 1.15 }
  measure: 68ch
spacing: { xs: 4px, sm: 8px, ms: 12px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px, 3xl: 64px }
rounded: { sm: 8px, md: 14px, full: 9999px }
shadow:
  search: "0 1px 2px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.08)"  # the only shadow
motion: { duration: 250ms, easing: "cubic-bezier(.2,.7,.3,1)" }
---

# Nairobi gyms: design brief (look B, "Neighbourhood guide")

**Role.** Senior UI/UX designer and front-end engineer who cares about hierarchy, whitespace, type, accessibility and restraint.

**Objective.** A gym directory for people in Nairobi who want a gym near home or work. It should feel friendly, local and trustworthy, and get them to open a gym's page and send an enquiry.

**Chosen by Dan** on 21 Dec 2026 from three looks (A Training floor, B Neighbourhood guide, C Evening session). Questions and options are in `../prompts/`.

## Overview

The page reads like a neighbourhood guide, not a sports ad. People in Nairobi think in areas (Kilimani, Westlands, Karen), so the first thing under the headline is a pill search and a row of area photos. Below that sit the filters and the gyms. Photos carry the colour; the interface stays white and ink. Jacaranda purple, the colour of Nairobi's October streets, appears only where something can be pressed.

## Colours (60 / 30 / 10)

| Share | Token | Light | Dark | Used for |
|---|---|---|---|---|
| 60 % | `--color-bg` | #FFFFFF | #161419 | Page floor |
| | `--color-surface` | #F7F7F7 | #211E26 | Skeletons, disabled fields, the owner area bands |
| 30 % | `--color-text` | #222222 | #F2F0F5 | All text and headings |
| | `--color-muted` | #6A6A6A | #B4ADBD | Addresses, counts, hints |
| | `--color-hairline` | #DDDDDD | #3A3540 | Dividers that carry no meaning |
| | `--color-border` | #8A8A8A | #857D8F | Outlines of inputs, chips, secondary buttons (3:1 or more) |
| 10 % | `--color-accent` | #6B3FA0 | #C9AEF0 | Primary buttons, links, chosen filters, focus ring |
| | `--color-accent-soft` / `-soft-text` | #F4EFFA / #4A2A73 | #2A2236 / #E3D6F7 | Chosen chip fill and text |
| Semantic | `--color-danger`, `--color-warn` | #C13515, #8A5A00 | #FF9B85, #F0C060 | Errors, "over budget" note; always with words |

Rules: the accent is never decorative (no purple headings, no purple backgrounds). No gradients. Text is never pure black.

## Typography

- One family: **Plus Jakarta Sans** (variable, 27 KB, self-hosted in `public/fonts/`, SIL Open Font License). Falls back to the system font while loading (`font-display: swap`).
- Scale: 13 / 14 / 16 / 20 / 28 / 40 px (`--font-xs` to `--font-2xl`). Page h1 40 px on laptop, 28 px on phone; gym names 20 px (cards 16 px at 600).
- Weights: 400 body, 600 labels and buttons, 700 headings. Letter-spacing -0.02em on 28 px and up.
- Line height 1.5 body, 1.15 headings. Running text max 68 characters wide.
- No all-caps labels.

## Layout

- Max width 1200 px, centred; side padding 16 px on phone, 24 px from 768 px, 32 px from 1100 px.
- Search page order: top bar, headline with one-line tagline, pill search, "Browse by area" photo row, filters, result count, gym grid, Load more.
- Gym grid: 1 column on phone, 2 at 720 px, 3 at 1100 px. Photo on top, text under it, no card box.
- Detail page: name and address first (the h1 is the first thing a screen reader or phone user meets), then the photo gallery, price, description and tags, then the enquiry form. (Corrected in step 20: the first draft said gallery first; the built order reads better.) On laptop the enquiry form sits in a right column (about one third) next to the facts.
- Owner pages: same top bar; simple stacked sections with headings and tables, no decoration.

## Spacing

4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px (`--space-xs` to `--space-3xl`). 16 px between cards, 24 px inside groups, 48 px between page sections (64 px on laptop).

## Shape

- Radius 8 px on buttons and inputs, 14 px on photos and panels, full pill on the search bar, chips and the favourite button.
- Borders 1 px; 2 px only for errors and the chosen gallery photo.
- One shadow in the whole site: under the pill search bar. Cards have no box, border or shadow; the photo corners are the shape.
- Buttons: primary = filled accent pill-ish (8 px radius), secondary = outline in `--color-border`, tertiary = text link. At least 44 px tall.

## Imagery

- Real gym photos (Unsplash, credited in `CREDITS.md`), already cropped to WebP at 960 px wide, named by activity (`boxing-2.webp`).
- Cards 4:3 on phone and tablet, 3:2 on laptop; area tiles square; gallery 16:9.
- Alt text says what is in the photo and which gym; area tile photos are decorative (`alt=""`) because the area name is the link text.
- No stock-photo text overlays, no filters, no dark shades over photos.

## Motion

- 250 ms ease-out on hover (photo zooms to 1.03 inside its frame, links underline), on chip press and on Load more (new cards fade in).
- Skeletons pulse while loading.
- Photo zoom only on devices that can hover (`hover: hover`), so a tap on a phone never leaves a photo stuck zoomed.
- `prefers-reduced-motion: reduce` turns all of it off: no zoom, no press shrink, no fade or slide, no smooth scrolling. Guarded by `src/motion.test.js`.

## Tone

Warm and plain, like a friend who knows the area. Short sentences, real numbers, no hype.
- "Gyms near home or work, across Nairobi."
- "45 gyms in 10 areas, with monthly prices and what each one offers."

## Components

- **Top bar:** 64 px, wordmark "Nairobi Gyms" left, text links right; the current page is ink with a 2 px underline (not colour alone). A hairline under it. Under 600 px: wordmark on one row, links on a second row that scrolls sideways; the owner's email is hidden from sight but still read out (guarded by `src/header.test.js`).
- **Pill search:** white, full radius, the one shadow, input plus a round accent Search button.
- **Area tile:** square photo (14 px radius), area name (600) and "7 gyms" under it. A real link to `/?q=<area>`.
- **Filter chip:** pill, 1 px border. Chosen = accent-soft fill, ink border, tick before the label.
- **Gym card:** photo, then name (link), area, "Ksh 3,000 to 6,000 a month", up to three tags as plain muted text. Heart button over the photo top-right. "Featured" label top-left on the photo.
- **Notice:** surface band with a 4 px left bar in the meaning colour (danger, warn or ink) and words that say what happened.
- **Forms:** label above, 48 px inputs, 8 px radius; error = 2 px danger border plus the error text.

## Avoid

Purple-to-blue gradients, glowing blobs, emoji decoration, three identical boxed cards, everything centred, soft shadows everywhere, filler copy ("Welcome to our platform"), all-caps eyebrow labels, cream with terracotta, black with acid green, purple used on anything that cannot be pressed.

## Responsive

| Width | Changes |
|---|---|
| 390 px | One column; area row scrolls sideways; filters stack; h1 28 px |
| 768 px | Two-column grid; filters four across |
| 1440 px | Three-column grid; area row shows all tiles; detail page two columns |

## References (structure only)

- Airbnb home and search: pill search, photo-first cards with no boxes, one shadow, one brand colour for actions.
- Apple web principles: one accent only for actions, whitespace as the pedestal, type does the work, motion explains.
