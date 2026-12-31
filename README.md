# GitBanner

Dynamic animated GitHub profile banner (`1200 × 1180`) for Ritik Raj (`redx7988`), powered by a Vercel Serverless Function.

- **Real-time pixel city hero (IST):** switches automatically across Dawn (`05:00–06:59`), Day (`07:00–16:59`), Sunset (`17:00–18:59`), and Night (`19:00–04:59`) with rising contribution skyline, rooftop billboard, traffic, clouds/stars, birds/plane, shooting star, and fireworks.
- **Interactive 3D isometric pixel-art contribution city & 3D pixel stats deck:** per-day 3D isometric pixel skyscrapers (height scaled by daily commits, 5 seeded architectural designs with stepped roofs, penthouses, antennas, blinking red peak beacon, and isometric pixel windows) — **click any 3D building** when viewing the SVG directly (`/api/banner`) to open a 3D pixel popup card showing that day's exact date, contribution count, and repositories contributed to (masks private repo names automatically).
- **Zero JS / Camo-safe:** pure `crispEdges` SVG + pure-CSS `:focus` interactivity + embedded subset WOFF2 pixel fonts (`Press Start 2P`, `VT323`) + `Content-Security-Policy` headers + `prefers-reduced-motion` support.

## Setup

Requires Node.js >= 20 (no runtime npm dependencies).

```bash
cp .env.example .env
# Add a read-only fine-grained GitHub Personal Access Token to .env
```

### Scripts

- `npm test` — run unit tests (`node:test`)
- `npm run preview` — generate `preview/{dawn,day,sunset,night}.svg` and `preview/index.html` (uses live data if `GITHUB_TOKEN` is set, otherwise mock data)
- `npm run dev` — start local server on `http://localhost:3000` (`/` for gallery, `/api/banner` for live endpoint)
- `npm run fonts` — re-instance & subset embedded fonts into `src/render/fonts.js` (requires Python `fonttools` + `brotli`)

## Query Parameters (`/api/banner`)

| Param | Values | Description |
|---|---|---|
| `phase` | `dawn` \| `day` \| `sunset` \| `night` | Force a sky phase |
| `hour` | `0`–`23` | Override IST hour |
| `mock` | `1` | Render with deterministic mock data |

## Deploying to Vercel

1. Push this repository to GitHub (e.g., `redx7988/gitbanner`).
2. Import the repository in Vercel and add the `GITHUB_TOKEN` environment variable (read-only fine-grained PAT).
3. Copy `profile/README.md` (replacing `GITBANNER_URL` with your Vercel domain) and `profile/camo-purge.yml` into `.github/workflows/` of `redx7988/redx7988`.
