# GitBanner

Dynamic pixel-art city SVG banner for Ritik Raj's GitHub profile (`redx7988`), powered by a Vercel Serverless Function.

- **Real-time sky (IST):** switches automatically across Dawn (`05:00–06:59`), Day (`07:00–16:59`), Sunset (`17:00–18:59`), and Night (`19:00–04:59`).
- **Live data:** 53-week GitHub contribution skyline, commits since 2022, streaks, top languages, and LeetCode (`REDX_7988`) stats.
- **Zero JS / Camo-safe:** pure SVG + embedded subset WOFF2 pixel fonts + CSS `@keyframes` animations with `prefers-reduced-motion` support.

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
- `npm run fonts` — re-subset Press Start 2P and VT323 into `src/render/fonts.js` (requires Python `fonttools` + `brotli`)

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
