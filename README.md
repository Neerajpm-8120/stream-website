# STREAM Ecosystem website

The public website for STREAM Ecosystem (Samagra Shiksha Kerala × CUSAT, under the STARS project), plus a front-end demo of the student portal.

Plain HTML, CSS and JavaScript. No framework, no `npm install`. Fonts, icons and photos are all in `assets/`, so the site works offline and on networks that block CDNs. Every page has English and Malayalam text, switched with the toggle in the header.

## Run it locally

```powershell
python -m http.server 8080
```

Then open http://localhost:8080.

## What's in the repo

| Path | What it is |
|---|---|
| `index.html`, `about.html`, `programmes.html`, `hubs.html`, `projects.html`, `newsletter.html`, `credits.html` | The public pages. These are what visitors see. |
| `portal/` | Front-end demo of the student portal (login, dashboard, course, game, leaderboard, olympiads). Data is kept in the browser only. |
| `assets/css/` | `stream.css` (site), `portal.css` (portal), `fonts.css` |
| `assets/js/` | `site.js` (language toggle, menu, tabs, filters, count-up numbers), `portal.js`, `icons.js` (local Lucide icon set) |
| `assets/fonts/`, `assets/logos/`, `assets/photos/`, `assets/img/` | Self-hosted fonts, partner logos, photos and illustrations |
| `src/` | Section sources and `build.py`, used to regenerate the public pages (see below) |
| `DESIGN.md` | Colours, type, spacing and component rules |

## Editing pages

The public pages (except `newsletter.html` and `credits.html`) are put together from the section files in `src/` by `src/build.py`.

- **Small text fix:** edit the page's `.html` file directly. It will be overwritten the next time someone runs the build, so make the same edit in `src/` too.
- **Anything bigger:** edit the section in `src/` (for example `src/intro-home.html` for the introduction on Home and About), then rebuild:

```powershell
python src/build.py .
```

`newsletter.html` and `credits.html` are edited directly; the build only refreshes their header and footer.

Every visible string has a Malayalam version in a `data-ml` attribute next to it. When you change English text, update the `data-ml` text as well.

`src/intro-old.html` is the earlier About introduction (background cards, founding principle, global challenges, STARS card). It is not used by the build; it is kept in case any of it should come back.

## Publishing

Any static host works (GitHub Pages, Netlify, an SSK server). Publish the repo root; `src/`, `README.md` and `DESIGN.md` are harmless if they go up too. For GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Before launch

- The Malayalam text is a first draft. Have a native speaker review it.
- Replace the Wikimedia Commons photos in `assets/photos/` with STREAM's own photos (with consent for any students shown), and update `credits.html`.
- Replace `stream@example.org`, confirm the figures with SSK and CUSAT, and add privacy and accessibility statements.
- The newsletter's field stories are credited by role only. Add names only after the people agree.
- The portal is a demo: data lives in the browser (localStorage). Teacher, BRC expert and admin views are not built yet. Olympiad dates and fees in `assets/js/portal.js` (`OPPS`) are sample values.

## Licences

Fonts (Manrope, Figtree, Atkinson Hyperlegible Next, Noto Sans Malayalam, Baloo Chettan 2) are under the SIL Open Font License. Icons are from Lucide (ISC). Photo credits are listed on `credits.html`. Logos belong to their organisations.
