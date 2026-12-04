# Diagrid · Pricing pages

Static builds of the pricing page options from the Figma file "Diagrid — Competitive Homepage Brief (Dec 2026)". No build step and no dependencies.

## Run it locally

- **Quickest:** open `option-a/index.html` or `option-b/index.html` in Safari.
- **Like production:** from the repo root, run `python3 -m http.server 8000`, then open http://localhost:8000/diagrid/pricing/option-a/ (or option-b/)

## Files

| Path | What it does |
|---|---|
| `shared/pricing.css` | Tokens, fluid type (`clamp()` from a 390px to a 1440px viewport), buttons, switches, compare, support, FAQ, final CTA, sticky bar, motion |
| `shared/pricing.js` | Prices, billing switch, compare and support tables, FAQ, sticky bar. Loads after the option's hero |
| `shared/fonts/` | Self-hosted Bricolage Grotesque, Geist and Geist Mono (latin subset, variable). All under the SIL Open Font License; the licenses are included |
| `option-a/` | Option A: the sizing ruler over five cards (`index.html`, `hero.css`, `hero.js`) |
| `option-b/` | Option B: plan cards with size pickers in Cloud Dedicated and BYOC; Cloud Plus keeps the highlight |

Each `hero.js` sets `window.PricingHero = { init, render, sticky }`, and `shared/pricing.js` calls it. A fix to anything below the hero only needs to be made once.

## Behaviour

- **Grid:** 1280px maximum content width with 16–32px fluid gutters, matching diagrid.io/pricing.
- **Layout switch:** one breakpoint at 1080px, where five cards stop fitting. Below it, the mobile layout runs as a centered column of at most 680px.
- **Ruler:**
  - Drag, click a size, or use the keyboard: arrow keys, Home/End and PageUp/PageDown.
  - The handle is an ARIA slider and reads out the plan and price.
  - On desktop there is one handle across both tracks. On mobile there is one track per model.
- **Prices:** taken from the live diagrid.io/pricing (Dec 2026), per size and billing period. BYOC 16–40 vCPUs is billed yearly only, so Monthly shows the yearly price with a note.
- **Motion:** 140–320ms with ease-out curves. Hover effects apply only on devices with a mouse. Everything respects "Reduce motion".
- **Compare:** two switches show Diagrid Cloud and/or Your environment, and at least one always stays on. "Show every limit" reveals all 17 live-page rows.

## Open items (from the client review)

- Button links are `#` placeholders.
- Three FAQ answers read "Answer pending from Diagrid": plan limits, moving between plans, and what the trial includes.

## Deploying to Cloudflare Pages

Connect this repo, leave the build command empty, and set the output directory to `/`. The pages are then served at `/diagrid/pricing/option-a/` and `/diagrid/pricing/option-b/`.
