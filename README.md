# GitBanner

Dynamic animated GitHub profile banner (`1200 × 1180`) for Ritik Raj (`redx7988`), powered by a Vercel Serverless Function.

- **Real-time pixel city hero (IST):** switches automatically across Dawn (`05:00–06:59`), Day (`07:00–16:59`), Sunset (`17:00–18:59`), and Night (`19:00–04:59`) with rising contribution skyline, rooftop billboard, traffic, clouds/stars, birds/plane, shooting star, and fireworks.
- **3D isometric contribution city & AI telemetry deck:** per-day 3D isometric contribution skyline (height & color scaled by daily commits, glowing peak beacon, scan shimmer, busiest weekday & daily average insights) paired with glass-style cards for GitHub telemetry + sparkline, language distribution bar, and LeetCode (`REDX_7988`) solved ring.
- **Zero JS / Camo-safe:** pure SVG + embedded subset WOFF2 fonts (`Press Start 2P`, `VT323`, `Space Grotesk`, `JetBrains Mono`) + CSS `@keyframes` animations with `prefers-reduced-motion` support.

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
