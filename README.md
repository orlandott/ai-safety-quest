# AI Safety Quest website redesign

A modern, Apple-inspired redesign of [aisafety.quest](https://aisafety.quest/): mostly white, generous whitespace, big tight typography, and soft ombre gradient accents. The copy stays close to the original site (lightly simplified), and the site contains no em dashes by request.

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

Zero dependencies: hand-written HTML, one shared `styles.css`, one shared `script.js` (nav blur, mobile menu, scroll-reveal). System font stack (SF Pro on Apple devices), inline SVG icons, SVG data-URI favicon. Deployable on any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Design system

- **Palette (Apple):** white `#ffffff`, light gray `#f5f5f7`, ink `#1d1d1f`, secondary `#6e6e73`, hairline `#d2d2d7`, action blue `#0071e3`
- **Ombre accents:** `#0090f7 > #5e5ce6 > #bf5af2 > #ff375f` (brand), plus warm (`#ff375f > #ff9f0a`) and cool (`#00c7be > #0090f7`) variants, used for gradient text, icon tiles, stat numbers, aurora backgrounds, and the CTA bands
- Pill buttons (980px radius), 28 to 36px card radii, translucent blurred sticky nav, `prefers-reduced-motion` respected

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Before launch

- The navigation call "apply" button (`navigation-calls.html#apply`) points at the Airtable application form. The volunteer button (`volunteer.html#apply`) still points at aisafety.quest as a placeholder — swap in the real form URL (marked with a `TODO` comment in the HTML).
- The BlueDot course links point at bluedot.org; deep-link the exact Future of AI and AGI Strategy course pages if desired.
- Update the `400+` figure if the current number is higher.
