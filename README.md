# AI Safety Quest — website redesign

A modern, Apple-inspired redesign of [aisafety.quest](https://aisafety.quest/): mostly white, generous whitespace, big tight typography, and soft ombré gradient accents. All of the original site's information is preserved, condensed into less text.

## Pages

| Page | Contents |
| --- | --- |
| `index.html` | Hero, impact stats, the three programs, how it works, mission, ecosystem resources |
| `programs.html` | Navigation Calls (what to expect), Quest Parties, Tavern Time, FAQ, booking |
| `get-involved.html` | Volunteer roles (Navigator, Program Manager, Generalist), commitment details, donations |
| `about.html` | Story, mission, values, place in the ecosystem |

## Stack

Zero dependencies — hand-written HTML, one shared `styles.css`, one shared `script.js` (nav blur, mobile menu, scroll-reveal). System font stack (SF Pro on Apple devices), inline SVG icons, SVG data-URI favicon. Deployable on any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Design system

- **Palette (Apple):** white `#ffffff`, light gray `#f5f5f7`, ink `#1d1d1f`, secondary `#6e6e73`, hairline `#d2d2d7`, action blue `#0071e3`
- **Ombré accents:** `#0090f7 → #5e5ce6 → #bf5af2 → #ff375f` (brand), plus warm (`#ff375f → #ff9f0a`) and cool (`#00c7be → #0090f7`) variants — used for gradient text, icon tiles, stat numbers, aurora backgrounds, and the CTA bands
- Pill buttons (980px radius), 28–36px card radii, translucent blurred sticky nav, `prefers-reduced-motion` respected

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Before launch

- Replace the "Book on aisafety.quest" link in `programs.html#book` with the real booking/Calendly URL (or embed the scheduler).
- Confirm the volunteer onboarding (Thinkific), Every.org, and LinkedIn URLs are the ones the team wants front and center.
- Update the `400+` people-guided stat if the current number is higher.
