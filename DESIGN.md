# STREAM Apex Hub — Design System

The public website and student portal, rebuilt (December 2026) from the two supplied layouts:
`STREAM Apex Hub Website.svg` (full home page, 1547 × 12001) and `Desktop - 1.svg` (alternate top half: photo-collage
hero, partner strip, impact band, programme tabs, hub bento). This replaces the earlier "Confluence" system
(Baloo Chettan 2 + Atkinson, navy ink, arc tiles). `FIGMA_MAKE_PROMPT.md` describes that older system and is out of date.

Tokens live in [`assets/css/stream.css`](assets/css/stream.css) under `:root`. Never hard-code a hex in a page.

---

## 1. Direction

Yellow fields, charcoal bands and full-colour photography, held together by a thin **network motif**: white nodes and
lines across yellow sections (`assets/img/network.svg`) and gold ones across dark sections (`network-gold.svg`), added with
the `.net-bg` class. Every section opens with a small **eyebrow**: an uppercase label with a coloured bar, varied by
section (`.eyebrow--teal`, `--pink`, `--green`, `--blue`, `--yellow`).

Choices made where the two layouts differed or needed adapting:

| Decision | Why |
|---|---|
| Hero from `Desktop - 1` (copy left, photo collage right), not the full-bleed photo hero | Keeps the headline on a solid field, so contrast never depends on a photo |
| Charcoal `#2D2D30` for dark bands, not the navy in `Desktop - 1` | The full-page layout uses charcoal throughout; one dark colour keeps it consistent |
| Newsletter added to the main nav | The newsletter is a real page with content; the layouts had no slot for it |
| No Privacy / Terms links in the footer | Those pages do not exist yet. Add them when they do |
| Programmes: tabs on Home, all three stacked on the Programmes page | Tabs suit a summary; the full page should be readable top to bottom |
| Placeholder project cards are not links | A card that goes nowhere is a broken promise. Real projects get links |

## 2. Colour

| Token | Hex | Role |
|---|---|---|
| `--yellow-500` | `#FDB813` | Brand fields, primary buttons, stat numbers on charcoal. Always with dark text on top |
| `--yellow-100` / `--cream` | `#FFF0C2` / `#FFF8E6` | Soft section washes (`.section--soft`, `.section--cream`) |
| `--yellow-text` | `#8A5A00` | The only "yellow" allowed as text on white |
| `--ink-900` | `#2D2D30` | Headings, dark sections, primary dark buttons |
| `--ink-950` | `#222224` | Footer |
| `--ink-700` / `--ink-500` | `#45454A` / `#6B6B71` | Body text / muted text |
| `--ink-200` / `--beige` | `#DCDCDF` / `#E8DFCC` | Borders |
| Accents | teal `#0B7884`, purple `#623494`, blue `#1673AE`, pink `#C1106A`, green `#0F7A42`, red `#C93A50`, orange `#F58220` | Tags, number squares, eyebrows. White text only on the -700 shades; orange, light green and yellow take dark text |
| Indigo 900 → 100 | `#3B3785` … `#D4D1F0` | The nested-circles structure diagram only |

## 3. Typography

| Role | Family |
|---|---|
| Display (headings, numbers) | **Manrope** variable 200–800 |
| Body | **Figtree** variable 300–900 |
| Malayalam (both roles) | **Noto Sans Malayalam** variable, picked up by the font stack |

All three are self-hosted woff2 in `assets/fonts/` (`fonts.css`). Malayalam headings drop the English `ch` measures,
lose letter-spacing and uppercase, use line-height 1.3, and step down in size below 600px so long words do not break.

## 4. Shape and space

Radii `6px` (buttons, small squares) · `8px` · `16px` (cards, photos) · `24px` (feature panels) · pill (tags, chips).
Container 1240px. Sections use `--section-y` (72 → 128px). Depth is flat apart from the hero collage and the login menu.

## 5. Components (class → where)

| Component | Notes |
|---|---|
| Header | Logo + "APEX HUB" lockup, underlined nav links, language toggle (globe · മല · EN), **Login** menu listing the four portals. Below 1080px a menu button opens nav plus portal buttons |
| `.collage` | Hero photo collage with the "87 STREAM Hubs" badge and decorative rings |
| `.partner-strip` | "A programme of": SSK, Government of Kerala, CUSAT (dark logo), STARS |
| `.stat-grid` | Six numbered stats on charcoal |
| `.prog-tabs` / `.prog-panel` | Programme tabs (WAI-ARIA tabs in `site.js`) |
| `.pillars` / `.wheel` | Four pillars of learning. Each quadrant is a toggle button; the centre and caption update. Below 560px it becomes four cards |
| `.stages` | Two-stage learning journey with timeline |
| `.corners` | Six hub corners as a photo bento (6-column grid from 1000px) |
| `.structure` | Nested circles SVG + four levels + stakeholder pills |
| `.project` | Feature + row cards on Home; filterable grid on Projects (`data-filter-group`, live status line) |
| `.gallery` | Activities photo grid |
| `.portal-cta` | Dark panel with four role cards (link to `portal/login.html?role=…`) and the five student steps |
| `.page-head` | Yellow page header with breadcrumb and network motif |

Icons: local Lucide subset in `assets/js/icons.js` (50 icons). Add new ones there; there is no CDN.

## 6. Motion

The hero collage rises in once on load (staggered). Everything else moves only when the user acts.
`prefers-reduced-motion: reduce` turns all of it off.

## 7. Bilingual rules

English is in the HTML; Malayalam sits in `data-ml` (and `data-ml-html`, `data-ml-aria-label`, …) on the same element.
`site.js` swaps them, sets `<html lang>`, stores the choice in `localStorage` (`stream-lang`) and fires `stream:lang`.
`.only-en` / `.only-ml` show text in one language only. The Malayalam is a draft and **needs native-speaker review**.

## 8. Accessibility floor

Skip link · one `h1` per page · targets ≥ 44px · visible focus rings · colour never the only signal (selected states
also change text weight, fill or underline) · works at 320px in both languages without sideways scrolling.

## 9. Files

```
index.html, about.html, programmes.html, hubs.html, projects.html, newsletter.html, credits.html
portal/*.html            Student portal demo (login supports ?role=student|teacher|brc|admin)
assets/css/stream.css    Tokens + all public-site components (portal.css builds on it)
assets/js/site.js        Language, menus, tabs, pillars wheel, project filter
assets/img/              network.svg, network-gold.svg, circuit.svg (placeholder pattern)
assets/photos/           Photos extracted from the design files, plus Commons photos used by the newsletter
```

The public pages are assembled from section fragments by a build script kept outside the site folder; edit the HTML
files directly from now on unless that script is brought into the project.
