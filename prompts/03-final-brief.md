# 03 · Final brief (Design Prompting Guide, step 6)

Input: Dan's pick (B, Neighbourhood guide) plus the brief facts in `01-brief-facts.md`.
Output: `../frontend/DESIGN.md`.

What was decided while writing B out in full:

| Question | Decision | Why |
|---|---|---|
| Exact palette, light and dark | 60 white #FFFFFF / 30 ink #222222 / 10 jacaranda #6B3FA0; dark #161419 / #F2F0F5 / #C9AEF0 | Every pair measured: text 5.4:1 to 16:1, accent buttons 7.4:1, input outlines 3.45:1 |
| Font loading | Plus Jakarta Sans variable file (27 KB) self-hosted in `public/fonts/`, OFL licence kept next to it | No new npm package, no third-party request, one file for all weights |
| Type scale | 13 / 14 / 16 / 20 / 28 / 40 px, weights 400 / 600 / 700 | Six sizes, three weights (design process rule) |
| Spacing | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px | 4 px base like the Airbnb reference |
| Cards | No box: photo with 14 px corners, then text | Removes the "three identical boxes" AI tell |
| Area row | Five areas with 7 gyms each plus "All areas"; each tile is a real link `/?q=Kilimani` | Nairobi people search by area; real links help the SEO guide's crawlable-links point |
| Search by area | Text search also matches a gym's area field | Owner-added gyms may not name the area in their description |
| Shadow | One, under the search pill | Apple principle 7 and the Airbnb one-shadow rule |
| Motion | 250 ms ease-out on hover, chip press and new cards; off with reduced motion | Look B's motion line |
