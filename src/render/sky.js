import { escapeXml, mulberry32 } from './util.js';

function renderPixelSun(cx, cy, theme) {
  const c = theme.celestialColor;
  const g = theme.celestialGlow;
  // Crisp stepped pixel disc (radius ~24px on 4px grid) + outer pixel glow
  const rects = [
    // Subtle outer halo
    `<rect x="${cx - 28}" y="${cy - 12}" width="56" height="24" fill="${g}" opacity="0.22"/>`,
    `<rect x="${cx - 12}" y="${cy - 28}" width="24" height="56" fill="${g}" opacity="0.22"/>`,
    `<rect x="${cx - 24}" y="${cy - 20}" width="48" height="40" fill="${g}" opacity="0.22"/>`,
    `<rect x="${cx - 20}" y="${cy - 24}" width="40" height="48" fill="${g}" opacity="0.22"/>`,
    // Core stepped circle
    `<rect x="${cx - 12}" y="${cy - 20}" width="24" height="40" fill="${c}"/>`,
    `<rect x="${cx - 20}" y="${cy - 12}" width="40" height="24" fill="${c}"/>`,
    `<rect x="${cx - 16}" y="${cy - 16}" width="32" height="32" fill="${c}"/>`,
    // Inner bright highlight
    `<rect x="${cx - 8}" y="${cy - 12}" width="12" height="8" fill="#ffffff" opacity="0.45"/>`,
    // Cardinal pixel rays
    `<rect x="${cx - 2}" y="${cy - 34}" width="4" height="8" fill="${g}" opacity="0.8"/>`,
    `<rect x="${cx - 2}" y="${cy + 26}" width="4" height="8" fill="${g}" opacity="0.8"/>`,
    `<rect x="${cx - 34}" y="${cy - 2}" width="8" height="4" fill="${g}" opacity="0.8"/>`,
    `<rect x="${cx + 26}" y="${cy - 2}" width="8" height="4" fill="${g}" opacity="0.8"/>`,
    // Diagonal pixel ray dots
    `<rect x="${cx - 26}" y="${cy - 26}" width="4" height="4" fill="${g}" opacity="0.7"/>`,
    `<rect x="${cx + 22}" y="${cy - 26}" width="4" height="4" fill="${g}" opacity="0.7"/>`,
    `<rect x="${cx - 26}" y="${cy + 22}" width="4" height="4" fill="${g}" opacity="0.7"/>`,
    `<rect x="${cx + 22}" y="${cy + 22}" width="4" height="4" fill="${g}" opacity="0.7"/>`,
  ];
  return `<g class="celestial">${rects.join('')}</g>`;
}

function renderPixelMoon(cx, cy, theme) {
  const c = theme.celestialColor;
  const g = theme.celestialGlow;
  // Crisp stepped pixel moon with craters and halo
  const rects = [
    `<rect x="${cx - 24}" y="${cy - 16}" width="48" height="32" fill="${g}" opacity="0.14"/>`,
    `<rect x="${cx - 16}" y="${cy - 24}" width="32" height="48" fill="${g}" opacity="0.14"/>`,
    // Full disc base
    `<rect x="${cx - 12}" y="${cy - 20}" width="24" height="40" fill="${c}"/>`,
    `<rect x="${cx - 20}" y="${cy - 12}" width="40" height="24" fill="${c}"/>`,
    `<rect x="${cx - 16}" y="${cy - 16}" width="32" height="32" fill="${c}"/>`,
    // Crescent cutout matching skyTop/skyMid
    `<rect x="${cx + 0}" y="${cy - 16}" width="16" height="24" fill="${theme.skyTop}"/>`,
    `<rect x="${cx + 4}" y="${cy - 20}" width="12" height="24" fill="${theme.skyTop}"/>`,
    `<rect x="${cx + 4}" y="${cy - 12}" width="16" height="20" fill="${theme.skyTop}"/>`,
    // Subtle crater pixels on lit crescent
    `<rect x="${cx - 12}" y="${cy - 4}" width="4" height="4" fill="#d4cfa0"/>`,
    `<rect x="${cx - 8}" y="${cy + 8}" width="4" height="4" fill="#d4cfa0"/>`,
    `<rect x="${cx - 16}" y="${cy + 4}" width="4" height="4" fill="#ded9ad"/>`,
  ];
  return `<g class="celestial">${rects.join('')}</g>`;
}

function renderClouds(theme) {
  if (!theme.clouds) return '';
  const clouds = [
    { x: 60, y: 42, scale: 1, cls: 'cloud1' },
    { x: 340, y: 26, scale: 0.85, cls: 'cloud2' },
    { x: 680, y: 68, scale: 1.05, cls: 'cloud3' },
    { x: 960, y: 236, scale: 0.9, cls: 'cloud4' },
    { x: 180, y: 256, scale: 0.8, cls: 'cloud5' },
  ];

  const main = theme.cloudColor;
  const shade = theme.cloudShade;

  return `<g class="clouds" opacity="0.88">${clouds
    .map((cl) => {
      const w = (n) => Math.round(n * cl.scale);
      return `<g transform="translate(${cl.x},${cl.y})"><g class="${cl.cls}">
        <rect x="${w(16)}" y="0" width="${w(36)}" height="${w(8)}" fill="${main}"/>
        <rect x="${w(8)}" y="${w(8)}" width="${w(60)}" height="${w(8)}" fill="${main}"/>
        <rect x="0" y="${w(16)}" width="${w(80)}" height="${w(12)}" fill="${main}"/>
        <rect x="${w(4)}" y="${w(24)}" width="${w(72)}" height="${w(4)}" fill="${shade}"/>
      </g></g>`;
    })
    .join('')}</g>`;
}

function renderStars(theme) {
  if (!theme.stars) return '';
  const rng = mulberry32(42079);
  const stars = [];
  for (let i = 0; i < 56; i += 1) {
    const x = Math.floor(rng() * 295) * 4 + 8;
    const y = Math.floor(rng() * 82) * 4 + 8;
    // Skip region directly behind moon (x 40..136, y 40..132) and clock badge (x 790..1190, y 0..56)
    if (x >= 44 && x <= 132 && y >= 44 && y <= 128) continue;
    if (x >= 792 && y <= 56) continue;

    const dur = (2.2 + rng() * 3.4).toFixed(2);
    const delay = (rng() * 4.5).toFixed(2);
    const kind = rng();
    const color = kind > 0.85 ? '#ffd166' : kind > 0.65 ? '#9bf6ff' : '#ffffff';

    if (kind > 0.9) {
      // Cross pixel sparkle
      stars.push(
        `<g class="star" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
          `<rect x="${x}" y="${y - 2}" width="2" height="6" fill="${color}"/>` +
          `<rect x="${x - 2}" y="${y}" width="6" height="2" fill="${color}"/>` +
          `</g>`
      );
    } else {
      const sz = kind > 0.55 ? 3 : 2;
      stars.push(
        `<rect class="star" x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${color}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
      );
    }
  }
  return `<g class="stars">${stars.join('')}</g>`;
}

function renderClockBadge(clock, theme, config) {
  const phaseUpper = escapeXml(clock.phase.toUpperCase());
  const tzLabel = escapeXml(config.timeZoneLabel || 'IST');
  const text = `${escapeXml(config.location)} · ${escapeXml(clock.label)} ${tzLabel} · ${phaseUpper}`;
  const dotColor =
    clock.phase === 'night'
      ? '#5ce1e6'
      : clock.phase === 'day'
        ? '#ffd43b'
        : clock.phase === 'dawn'
          ? '#ffb35c'
          : '#ff7b89';

  return `<g class="clock-badge">
    <rect x="816" y="14" width="364" height="30" fill="${theme.billboardBg}" opacity="0.88"/>
    <rect x="816" y="14" width="364" height="2" fill="${theme.panelBorder}"/>
    <rect x="816" y="42" width="364" height="2" fill="${theme.panelBorder}"/>
    <rect x="816" y="14" width="2" height="30" fill="${theme.panelBorder}"/>
    <rect x="1178" y="14" width="2" height="30" fill="${theme.panelBorder}"/>
    <rect x="830" y="25" width="8" height="8" fill="${dotColor}" class="beacon-soft"/>
    <text x="848" y="36" font-family="'VT', monospace" font-size="22" fill="${theme.text}">${text}</text>
  </g>`;
}

export function renderSky({ clock, theme, config }) {
  let celestial = '';
  if (theme.celestial === 'moon') {
    celestial = renderPixelMoon(84, 86, theme);
  } else if (clock.phase === 'dawn') {
    celestial = renderPixelSun(84, 248, theme);
  } else if (clock.phase === 'sunset') {
    celestial = renderPixelSun(1112, 248, theme);
  } else {
    celestial = renderPixelSun(1112, 92, theme);
  }

  return `<g class="sky-layer">
    <rect x="0" y="0" width="1200" height="560" fill="url(#skyGrad)"/>
    ${renderStars(theme)}
    ${celestial}
    ${renderClouds(theme)}
    ${renderClockBadge(clock, theme, config)}
  </g>`;
}
