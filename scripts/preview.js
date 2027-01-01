import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import CONFIG from '../src/config.js';
import { getClock, PHASES } from '../src/time.js';
import { getTheme } from '../src/themes.js';
import { getData } from '../src/data/index.js';
import { renderBanner } from '../src/render/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'preview');

const PHASE_HOURS = {
  dawn: 6,
  day: 12,
  sunset: 18,
  night: 22,
};

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const hasToken = Boolean(process.env.GITHUB_TOKEN);
  const data = await getData({
    token: process.env.GITHUB_TOKEN,
    mock: !hasToken,
    config: CONFIG,
  });

  const now = new Date();
  const sizes = {};

  for (const phase of PHASES) {
    const clock = getClock(now, { hour: PHASE_HOURS[phase], phase, timeZone: CONFIG.timeZone });
    const theme = getTheme(phase);
    const svg = renderBanner({ data, clock, theme, config: CONFIG });
    const outPath = path.join(OUT_DIR, `${phase}.svg`);
    await fs.writeFile(outPath, svg, 'utf-8');
    sizes[phase] = Buffer.byteLength(svg, 'utf-8');
    console.log(`Wrote preview/${phase}.svg (${sizes[phase]} bytes)`);
  }

  const modeLabel = hasToken ? 'LIVE DATA (GitHub + LeetCode)' : 'MOCK DATA';
  const cards = PHASES.map(
    (phase) => `
    <section class="card" id="phase-${phase}">
      <div class="meta">
        <h2>${phase.toUpperCase()}</h2>
        <span>${(sizes[phase] / 1024).toFixed(1)} KB · <a href="/api/banner?phase=${phase}" target="_blank" style="color:#58a6ff;text-decoration:none;">Open Direct SVG (Click Buildings)</a></span>
      </div>
      <object type="image/svg+xml" data="${phase}.svg" width="830" aria-label="Ritik Raj Pixel City - ${phase}"></object>
    </section>`
  ).join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GitBanner Preview (${modeLabel})</title>
  <style>
    body {
      margin: 0;
      padding: 28px 16px 64px;
      background: #0d1117;
      color: #e6edf3;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 28px;
    }
    header {
      width: 830px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #30363d;
      padding-bottom: 12px;
    }
    header h1 { font-size: 18px; margin: 0; }
    header span { font-size: 13px; color: #8b949e; }
    .card {
      width: 830px;
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 10px;
      padding: 14px;
      box-sizing: content-box;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 10px;
    }
    .meta h2 { font-size: 14px; margin: 0; letter-spacing: 0.08em; color: #58a6ff; }
    .meta span { font-size: 12px; color: #8b949e; }
    img, object { display: block; width: 830px; height: auto; border-radius: 8px; }
  </style>
</head>
<body>
  <header>
    <h1>GitBanner Preview Gallery</h1>
    <span>${modeLabel} · Simulated GitHub README width (830px)</span>
  </header>
  ${cards}
</body>
</html>
`;

  await fs.writeFile(path.join(OUT_DIR, 'index.html'), html, 'utf-8');
  console.log(`Wrote preview/index.html (${modeLabel})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
