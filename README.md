# AI Safety Quest website redesign

A modern, Apple-inspired redesign of [aisafety.quest](https://aisafety.quest/): mostly white, generous whitespace, big tight typography, and one blue accent used sparingly. The copy stays close to the original site (lightly simplified), and the site contains no em dashes by request.

## Pages

Same structure as the original site:

| Page | Contents |
| --- | --- |
| `index.html` | Hero ("You want to help with AI safety. We'll point the way."), stats, what we do |
| `navigation-calls.html` | Who calls are for, how a call goes, preparing for a call, apply |
| `volunteer.html` | Open roles (Coaching, Community Management, Public Outreach, Increasing Our Impact, Writing and Research), writing topics, apply |
| `about.html` | Story, contact email, current team members, alumni |
| `donate.html` | Donation info with Every.org link and fiscal sponsorship note |

## Stack

Zero dependencies and no build step: hand-written HTML, one shared `styles.css`, one shared `script.js` (nav blur, mobile menu, scroll-reveal). System font stack (SF Pro on Apple devices), inline SVG icons, SVG data-URI favicon. Deployable on any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Editable content

Each page keeps its nav, hero and footer in HTML, and builds the sections
below the hero from `content/<page>.json`. `render.js` turns those blocks
into the same markup the pages previously had hand-written, so the team can
add, remove and reorder sections without touching HTML.

| File | Purpose |
| --- | --- |
| `content/*.json` | One file per page, a list of blocks |
| `render.js` | Builds the blocks into markup; also holds the icon set |
| `.pages.yml` | The editing forms shown by [Pages CMS](https://pagescms.org) |
| `assets/` | Images uploaded through the CMS |
| `docs/editing-the-site.md` | Plain-language guide for non-technical editors |

Block types: `cards`, `people`, `stats`, `timeline`, `prose`, `resources`,
`split`, `statement`, `cta`. Every type is available on every page.

To add a block type, add a builder to `BLOCKS` in `render.js` and a matching
entry under `blocks:` in `.pages.yml`. To add an icon, add its paths to
`ICONS` and its name to the two `icon` dropdowns in `.pages.yml`.

Because the content is fetched at runtime, pages must be served over HTTP
rather than opened as `file://`.

## Design system

- **Palette:** white `#ffffff`, light gray `#f5f5f7`, ink `#1d1d1f`, secondary `#6e6e73`, hairline `#d2d2d7`, action green `#0d7d6e`. The neutrals stay Apple; the accent comes from the brand moodboard, which runs deep teal through mint.
- **One accent:** everything that used to carry its own gradient (eyebrows, stat numbers, icon tiles, step numbers, avatars) is now flat `#0d7d6e`, or a 10% tint of it behind icons. Icon tiles have a single appearance rather than four. Body links use `#0b6b5f`, a step darker, so long-form text holds up.
- **Contrast:** the accent carries white button labels and sits on white as small text, so it is pinned at 5.0:1 on white; `--link` is 6.4:1. Changing either means rechecking both, since each one does both jobs.
- **One gradient**, `--grad-brand`, kept for two moments per page at most: the hero headline and the call-to-action band. The hero also has a soft blurred wash behind it.
- **Vertical rhythm:** `--gap-md`/`--gap-lg`/`--gap-xl` drive the three CMS spacing options. Each section sets the same padding above and below, and neighbouring sections that share a background collapse the gap between them so it is never paid twice.
- **Motion:** scroll reveals animate `translate`, hovers animate `transform`, deliberately different properties so neither cancels the other out. Elements with their own hover transition must include `var(--t-reveal)` in their transition list.
- Pill buttons (980px radius), 28 to 36px card radii, translucent blurred sticky nav, `prefers-reduced-motion` respected

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Before launch

- The navigation call "apply" button (`navigation-calls.html#apply`) points at the Airtable application form, and the volunteer button (`volunteer.html#apply`) at the Fillout volunteer form.
- The BlueDot course links point at bluedot.org; deep-link the exact Future of AI and AGI Strategy course pages if desired.
- Update the `400+` figure if the current number is higher.
- Connect the repository at [app.pagescms.org](https://app.pagescms.org) and add the team as collaborators so they can edit.
