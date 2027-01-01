<div align="center">

# GitBanner — Real-Time 3D Pixel-Art City for GitHub Profiles

**Replace your plain GitHub README with a living, real-time animated pixel-art city & interactive 3D contribution skyline.**

<img src="docs/themes/night.svg" width="100%" alt="GitBanner — Animated 3D Pixel City (Night Theme)" />

<p>
  <a href="https://gitbanner-sigma.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Click_3D_Buildings-5ce1e6?style=for-the-badge" alt="Live Interactive Demo" /></a>
  <img src="https://img.shields.io/badge/Zero_Dependencies-Node_%E2%89%A5_20-22c55e?style=for-the-badge&logo=node.js&logoColor=white" alt="Node >= 20" />
  <img src="https://img.shields.io/badge/Pure_SVG_%2B_CSS-Camo_Safe-f59e0b?style=for-the-badge" alt="Pure SVG + CSS" />
  <img src="https://img.shields.io/badge/Deploy-Vercel_Serverless-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

</div>

---

## What You Are Downloading — Features & Animations

Every banner is a **100% self-contained `1200 × 1180` SVG** rendered on the fly by a lightweight Vercel serverless function (zero runtime npm packages, zero JavaScript inside the SVG, embedded subset WOFF2 `Press Start 2P` + `VT323` pixel fonts) so it plays smoothly inside GitHub's `camo` image proxy.

### 1. Cinematic Intro Animation (Replays on Every Profile Visit)
| Timeline | What Animates |
|---|---|
| `0.0s – 0.8s` | Real-time sky gradient and pixel Sun or cratered Crescent Moon fade in, alongside your live local city clock badge. |
| `0.4s – 3.0s` | Distant parallax skyline slides up, then **53 foreground buildings** (your last 53 weeks of GitHub activity) **rise left-to-right from the ground** with a blinking red aviation beacon on your busiest week. |
| `3.0s – 5.2s` | Sidewalk streetlights and the 2-lane road light up; the **rooftop billboard drops into place**, types out your **name letter-by-letter**, and reveals your title & current focus. |
| `5.0s – 7.0s` | Four **3D-beveled pixel-art telemetry boxes** slide in while your **365-day 3D isometric skyscrapers** rise across the city block and your 44-block language cartridge fills left-to-right. |

> **Accessibility built in:** Visitors with `prefers-reduced-motion: reduce` enabled automatically skip motion and see the finished resting city immediately.

### 2. Continuous Ambient City Loop
- **2-Lane Moving Traffic:** A yellow pixel taxi, purple compact car, cyan city bus, and red sports car cruise in opposite lanes with matched lane speeds so cars never collide — complete with **translucent yellow headlight cones and red taillights at night**.
- **Living Windows & Beacons:** Seeded building windows flicker on and off organically during Sunset and Night while red rooftop beacons blink on peak towers.
- **Dynamic Sky Life:**
  - **Dawn & Day:** 5 pixel cloud clusters drifting across the sky + **3 pixel birds with 2-frame flapping wings**.
  - **Day, Sunset & Night:** A **pixel airplane** cruising across the upper sky (with blinking red/green wingtip navigation lights at Sunset & Night).
  - **Night:** **50+ twinkling pixel stars** (including cross sparkles), **diagonal shooting stars** every 9 seconds, and **dual 12-particle pixel firework bursts**.

### 3. Interactive 3D Isometric Contribution City + Live Dev Stats
- **1 Building = 1 Day of Commits:** Every active day in the last year rises from a 3D isometric city block, scaled in height and shaded across 4 phase-matched architectural tiers.
- **5 Unique Seeded Pixel Skyscraper Designs:** Recessed parapet high-rises, **2-tier stepped setback towers**, **3D rooftop penthouses / AC units**, **radio antenna spires**, and a **landmark peak skyscraper** — all featuring **isometric-skewed lit and unlit pixel windows** on both visible 3D walls.
- **Click-to-Inspect Day & Repository Popups (Pure CSS, Zero JS):** Opening the SVG directly (or clicking the banner from your GitHub profile) lets anyone **click any 3D building** to inspect that exact day's date, weekday, commit count, and per-repository breakdown (private repository names are automatically masked as `Private Repo`).
- **All Your Dev Telemetry in 3D Pixel Boxes:**
  - **GitHub Stats:** Contributions (last year), all-time commits since joining GitHub, 18-week mini pixel bar chart, current & best streak with pixel flame, public repos, PRs, plus automatic Stars & Followers readout once `> 0`.
  - **Top Languages:** 44-block 3D pixel meter + 2-column 3D swatch legend aggregated by byte size across your public non-fork repositories.
  - **LeetCode · DSA:** Total solved recessed 3D cartridge badge + segmented Easy / Medium / Hard 3D pixel progress bars (automatically hides unranked placeholders or gracefully displays `--` if left blank).

---

## Real-Time Sky Themes (Switches Automatically by Your Timezone)

The banner checks the current time in your configured `timeZone` and shifts the sky, celestial body, window lighting ratio, traffic headlights, and 3D box bevel palettes automatically across **4 real-time phases** *(the previews below are live animated SVGs!)*:

<table>
  <tr>
    <td width="50%" align="center">
      <b>🌅 Dawn (05:00 – 06:59)</b><br/>
      <sub>Purple-to-peach horizon · rising sun · drifting clouds · flapping birds · early lit windows</sub>
      <br/><br/>
      <img src="docs/themes/dawn.svg" width="100%" alt="Dawn Theme Preview" />
    </td>
    <td width="50%" align="center">
      <b>☀️ Day (07:00 – 16:59)</b><br/>
      <sub>Bright blue sky · high pixel sun · clouds · birds · airplane · crisp architectural brick &amp; steel</sub>
      <br/><br/>
      <img src="docs/themes/day.svg" width="100%" alt="Day Theme Preview" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>🌇 Sunset (17:00 – 18:59)</b><br/>
      <sub>Violet-to-coral dusk · setting orange sun · airplane wingtip lights · city windows warming up</sub>
      <br/><br/>
      <img src="docs/themes/sunset.svg" width="100%" alt="Sunset Theme Preview" />
    </td>
    <td width="50%" align="center">
      <b>🌙 Night (19:00 – 04:59)</b><br/>
      <sub>Midnight navy · cratered moon · twinkling stars · headlights · shooting star · pixel fireworks</sub>
      <br/><br/>
      <img src="docs/themes/night.svg" width="100%" alt="Night Theme Preview" />
    </td>
  </tr>
</table>

---

## Click-to-Inspect 3D Building Popups

When opened directly (via clicking your GitHub README banner or the `3D City — Click Buildings` badge), clicking any 3D skyscraper highlights the tower, places a golden pixel reticle on its roof, and opens a 3D pixel inspector popup showing that day's contributions and repositories:

<table>
  <tr>
    <td width="50%" align="center">
      <b>Multi-Repo Peak Day Inspection</b><br/><br/>
      <img src="docs/screenshots/click-dec24.png" width="100%" alt="Clicking Dec 24 3D building showing MoboLink and redx7988 contributions" />
    </td>
    <td width="50%" align="center">
      <b>Switching Between Any Active Building</b><br/><br/>
      <img src="docs/screenshots/click-aug25.png" width="100%" alt="Clicking Aug 25 3D building showing RExchange contributions" />
    </td>
  </tr>
</table>

---

## Set Up Your Own Banner (Step-by-Step Guide)

You only need **Node.js 20+**, a **GitHub account**, and a free **Vercel account** — zero npm packages to install.

### Step 1 — Fork & Clone This Repository
1. Click **Fork** at the top-right of this GitHub page to create `<your-username>/gitbanner`.
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/gitbanner.git
   cd gitbanner
   ```

### Step 2 — Put Your Details in `src/config.js`
Open [`src/config.js`](src/config.js) and edit your profile fields:

```js
export const CONFIG = {
  username: 'your-github-username', // Your GitHub username
  leetcode: 'your-leetcode-handle', // Your LeetCode username (set '' if you don't use LeetCode)
  name: 'YOUR NAME',                // Big pixel-art name typed on the rooftop billboard
  title: 'Full-Stack Developer · Building with TypeScript, Go & AI',
  focus: 'Currently: Shipping open-source developer tools',
  location: 'Bengaluru',            // City label shown in the top-right live clock
  timeZone: 'Asia/Kolkata',         // Any IANA timezone: 'America/New_York', 'Europe/London', 'Asia/Tokyo', etc.
  timeZoneLabel: 'IST',             // Short label displayed beside HH:MM (e.g. 'EST', 'UTC', 'JST', 'IST')
  tech: ['TypeScript', 'Go', 'React', 'Next.js', 'Docker'], // Footer 3D pixel tech chips
  joinedYear: 2022,                 // Year you joined GitHub (used to sum all-time commits)
  links: {
    linkedin: 'https://www.linkedin.com/in/your-handle',
    email: 'you@example.com',
    portfolio: 'https://your-site.dev/',
  },
};
```

### Step 3 — Preview Locally (Optional)
Test all 4 sky phases locally before pushing:
```bash
# Run the unit test suite (20 tests)
npm test

# Generate preview/{dawn,day,sunset,night}.svg + preview/index.html (uses mock data if GITHUB_TOKEN is unset)
npm run preview

# Start local dev server on http://localhost:3000 (gallery) and http://localhost:3000/api/banner (live SVG)
npm run dev
```

Commit and push your `src/config.js` changes to `main`:
```bash
git add src/config.js
git commit -m "Configure GitBanner for my profile"
git push origin main
```

### Step 4 — Host Free on Vercel
You have two ways to power your GitHub stats on Vercel:

#### Option A: Zero-Token Automatic Sync (Simplest — No Personal Access Token Needed)
1. On your GitHub fork, open the **Actions** tab, enable workflows if prompted, select **Sync GitHub Stats Snapshot**, and click **Run workflow** once.
   - This uses GitHub Actions' built-in `GITHUB_TOKEN` to populate `src/data/snapshot.json` with your real contribution calendar and auto-refreshes every **6 hours**.
2. Go to [vercel.com/new](https://vercel.com/new), import your `<your-username>/gitbanner` repository, and click **Deploy** (zero configuration needed — `/` and `/api/banner` both serve your live banner!).

#### Option B: Real-Time 5-Minute Live GraphQL Polling (Recommended)
1. Go to **GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**:
   - **Repository access:** *Public Repositories (read-only)* (no extra permissions needed).
2. Import `<your-username>/gitbanner` at [vercel.com/new](https://vercel.com/new).
3. Under **Environment Variables**, add:
   - **Key:** `GITHUB_TOKEN`
   - **Value:** `<your-read-only-token>`
4. Click **Deploy**. Your banner will now query GitHub GraphQL + LeetCode live with a 5-minute Vercel Edge cache (`s-maxage=300`).

### Step 5 — Add the Banner to Your GitHub Profile `README.md`
1. Create (or open) your special profile repository: `https://github.com/<your-username>/<your-username>`.
2. Replace `README.md` using the template in [`profile/README.md`](profile/README.md) (swap in your Vercel domain and social links):

```html
<p align="center">
  <a href="https://<your-vercel-domain>.vercel.app/api/banner">
    <img src="https://<your-vercel-domain>.vercel.app/api/banner" width="100%" alt="Interactive 3D Pixel City Banner" />
  </a>
</p>

<p align="center">
  <a href="https://<your-vercel-domain>.vercel.app/api/banner">
    <img src="https://img.shields.io/badge/3D_City-Click_Buildings-5ce1e6?style=for-the-badge" alt="Interactive 3D City" />
  </a>
  <a href="https://www.linkedin.com/in/<your-linkedin>">
    <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="mailto:<your-email>">
    <img src="https://img.shields.io/badge/Gmail-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Gmail" />
  </a>
  <a href="https://<your-portfolio-url>">
    <img src="https://img.shields.io/badge/Portfolio-0B1026?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio" />
  </a>
</p>
```

### Step 6 — Enable 30-Minute GitHub Camo Cache Refresh (So Day/Night Updates On Time)
GitHub caches external README images through `camo.githubusercontent.com`. To make sure visitors always see your current Dawn / Day / Sunset / Night sky without stale caching:

1. In your **profile repository** (`<your-username>/<your-username>`), create `.github/workflows/camo-purge.yml`.
2. Copy the contents of [`profile/camo-purge.yml`](profile/camo-purge.yml) into it and commit to `main`.
   - It automatically sends a `PURGE` request to GitHub's Camo proxy every **30 minutes** and whenever you update your README.

---

## URL Query Parameters (`/` or `/api/banner`)

| Parameter | Values | Example | Description |
|---|---|---|---|
| `phase` | `dawn` \| `day` \| `sunset` \| `night` | `/api/banner?phase=night` | Preview a specific sky theme regardless of current time |
| `hour` | `0` – `23` | `/api/banner?hour=18` | Simulate a specific local hour (`0–23`) |
| `mock` | `1` | `/api/banner?mock=1` | Render deterministic sample data (great for offline testing) |

---

## Project Structure

```text
gitbanner/
├── api/banner.js                 # Vercel Serverless Function handler (CSP + Edge cache headers)
├── src/
│   ├── config.js                 # ← Edit this file to customize for your profile
│   ├── time.js                   # IANA timezone clock & 4-phase resolver
│   ├── themes.js                 # Dawn / Day / Sunset / Night pixel & 3D building palettes
│   ├── data/
│   │   ├── github.js             # Single-call GitHub GraphQL (stats, streaks, languages, per-day repos)
│   │   ├── leetcode.js           # Public LeetCode GraphQL fetcher
│   │   ├── index.js              # Bounded cache, stampede coalescing & snapshot fallback
│   │   └── mock.js               # Deterministic sample dataset
│   └── render/
│       ├── index.js              # SVG composer & shared <defs>
│       ├── sky.js                # Sky gradient, pixel sun/moon, clouds, stars & clock badge
│       ├── city.js               # Parallax skyline & 53 rising weekly contribution buildings
│       ├── street.js             # Streetlamps, 2-lane road & 4 animated pixel vehicles
│       ├── billboard.js          # Rooftop billboard & per-character typed name
│       ├── isocity.js            # 365-day 3D isometric pixel skyscrapers & click-to-inspect popups
│       ├── deck.js               # 3D-beveled pixel boxes (GitHub, Languages, LeetCode) & footer chips
│       ├── effects.js            # Flapping birds, airplane, shooting star & pixel fireworks
│       ├── styles.js             # CSS @keyframes, pure-CSS :focus popups & reduced-motion rules
│       └── fonts.js              # Base64 subset WOFF2 pixel fonts (Press Start 2P + VT323)
├── scripts/
│   ├── preview.js                # Generates preview/*.svg + local preview gallery
│   ├── dev-server.js             # Zero-dependency local HTTP dev server
│   ├── update-snapshot.js        # Refreshes src/data/snapshot.json
│   └── build-fonts.py            # Re-subsets WOFF2 fonts via Python fonttools
├── profile/
│   ├── README.md                 # Ready-to-copy template for <username>/<username>
│   └── camo-purge.yml            # 30-minute GitHub Camo cache purge Action
└── test/                         # Node built-in test suite (20 unit & security tests)
```
