# Diagrid · Pricing review

The client presentation and both pricing page options, linked together.

| Path | What it is |
|---|---|
| `index.html` | The presentation (landing page). 13 slides on the Figma 1920×1080 canvas, scaled to fit the screen at 16:9. On phones held upright, the slides reflow into readable cards |
| `deck/` | Presentation styles and controller: paging, keys, contents, deep links, live previews |
| `nav/` | The Presentation · Option A · Option B switch shared by every page |
| `pricing/` | Option A, Option B and their shared code (see `pricing/README.md`) |

## Presentation controls

- **Move between slides:** ← → Space, PageUp/PageDown, Home/End, a trackpad swipe or vertical flick, or a touch swipe.
- **Contents:** G (or the bottom-left button) opens the contents.
- **Deep links:** every slide has its own link, e.g. `index.html#slide-5`. Switching to an option and back returns you to the slide you left.
- **Live previews:** the screens on slides 4–10 are the real option pages, loaded as still previews (the iframe name starts with `comp`). Click a preview to open that option.

## Run it locally

From the repo root, run `python3 -m http.server 8000`, then open http://localhost:8000/diagrid/

Opening the file directly also works, but some browsers block the previews from scrolling to their section over `file://`.
