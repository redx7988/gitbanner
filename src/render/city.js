import { mulberry32 } from './util.js';

const GROUND_Y = 560;
const MIN_H = 40;
const MAX_H = 230;

// Hand-coded distant skyline towers for pixel parallax depth
const FAR_TOWERS = [
  [0, 52, 112], [48, 44, 152], [88, 60, 128], [144, 36, 176], [176, 56, 136],
  [228, 48, 196], [272, 64, 144], [332, 44, 168], [372, 52, 120], [420, 68, 188],
  [484, 44, 140], [524, 56, 208], [576, 48, 160], [620, 64, 132], [680, 40, 184],
  [716, 60, 156], [772, 48, 200], [816, 56, 148], [868, 44, 176], [908, 68, 136],
  [972, 52, 192], [1020, 48, 152], [1064, 60, 172], [1120, 44, 128], [1160, 44, 160],
];

export function renderFarSkyline({ theme }) {
  const rng = mulberry32(9901);
  const parts = [];

  for (let i = 0; i < FAR_TOWERS.length; i += 1) {
    const [x, w, h] = FAR_TOWERS[i];
    const y = GROUND_Y - h;
    const fill = i % 2 === 0 ? theme.farSkyline : theme.farSkylineAlt;
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
    // Occasional pixel spire
    if (i % 4 === 1) {
      const sx = x + Math.floor(w / 2) - 2;
      parts.push(`<rect x="${sx}" y="${y - 16}" width="4" height="16" fill="${fill}"/>`);
    } else if (i % 5 === 0) {
      parts.push(`<rect x="${x + 8}" y="${y - 8}" width="${w - 16}" height="8" fill="${fill}"/>`);
    }
    // Tiny distant dimly lit windows at sunset/night
    if (theme.litRatio >= 0.3) {
      let farWinPath = '';
      for (let wy = y + 12; wy < GROUND_Y - 110; wy += 16) {
        for (let wx = x + 8; wx < x + w - 10; wx += 12) {
          if (rng() < 0.22) {
            farWinPath += `M${wx},${wy}h2v3h-2z`;
          }
        }
      }
      if (farWinPath) {
        parts.push(`<path d="${farWinPath}" fill="${theme.windowOn}" opacity="0.32"/>`);
      }
    }
  }

  return `<g class="far-skyline">${parts.join('')}</g>`;
}

function normalizeWeeks(rawWeeks) {
  if (Array.isArray(rawWeeks) && rawWeeks.length > 0) {
    const sliced = rawWeeks.slice(-53);
    if (sliced.length === 53) return sliced;
    return Array(53 - sliced.length).fill(0).concat(sliced);
  }
  // Gentle fallback skyline when GitHub data is unavailable
  const rng = mulberry32(1337);
  return Array.from({ length: 53 }, () => Math.floor(rng() * 5));
}

export function renderCity({ data, theme }) {
  const weeks = normalizeWeeks(data?.github?.weeks);
  const maxWeek = Math.max(1, ...weeks);
  let tallestIdx = -1;
  let tallestVal = 0;
  for (let i = 0; i < weeks.length; i += 1) {
    if (weeks[i] > tallestVal) {
      tallestVal = weeks[i];
      tallestIdx = i;
    }
  }

  const rng = mulberry32(20267988);
  const canFlicker = theme.name === 'night' || theme.name === 'sunset';
  let flickerCount = 0;
  const MAX_FLICKER = 76;

  const buildings = [];

  for (let i = 0; i < 53; i += 1) {
    const val = weeks[i] ?? 0;
    const rawH = MIN_H + Math.sqrt(val / maxWeek) * (MAX_H - MIN_H);
    const h = Math.max(MIN_H, Math.round(rawH / 4) * 4);
    const x = 18 + i * 22;
    const w = 20;
    const y = GROUND_Y - h;

    const shadeIdx = Math.floor(rng() * theme.building.length);
    const bodyFill = theme.building[shadeIdx];
    const roofStyle = Math.floor(rng() * 4); // 0=antenna, 1=water tank, 2=stepped, 3=flat

    const bParts = [];

    // Rooftop detail (drawn above y, still strictly <= GROUND_Y)
    if (i === tallestIdx && tallestVal > 0) {
      // Radio mast + blinking red beacon on tallest week
      bParts.push(`<rect x="${x + 4}" y="${y - 6}" width="12" height="6" fill="${bodyFill}"/>`);
      bParts.push(`<rect x="${x + 9}" y="${y - 26}" width="2" height="20" fill="${theme.buildingEdge}"/>`);
      bParts.push(
        `<g class="beacon">` +
          `<rect x="${x + 6}" y="${y - 32}" width="8" height="8" fill="#ff3b5c" opacity="0.35"/>` +
          `<rect x="${x + 8}" y="${y - 30}" width="4" height="4" fill="#ff3b5c"/>` +
          `</g>`
      );
    } else if (roofStyle === 0) {
      // Antenna
      const antH = 12 + Math.floor(rng() * 10);
      bParts.push(`<rect x="${x + 9}" y="${y - antH}" width="2" height="${antH}" fill="${theme.buildingEdge}"/>`);
      bParts.push(`<rect x="${x + 7}" y="${y - Math.floor(antH * 0.6)}" width="6" height="2" fill="${theme.buildingEdge}"/>`);
    } else if (roofStyle === 1 && h >= 56) {
      // Water tank
      bParts.push(`<rect x="${x + 4}" y="${y - 4}" width="2" height="4" fill="${theme.buildingEdge}"/>`);
      bParts.push(`<rect x="${x + 12}" y="${y - 4}" width="2" height="4" fill="${theme.buildingEdge}"/>`);
      bParts.push(`<rect x="${x + 3}" y="${y - 12}" width="12" height="8" fill="${theme.buildingEdge}"/>`);
      bParts.push(`<rect x="${x + 5}" y="${y - 15}" width="8" height="3" fill="${bodyFill}"/>`);
    } else if (roofStyle === 2 && h >= 52) {
      // Stepped crown
      bParts.push(`<rect x="${x + 3}" y="${y - 6}" width="14" height="6" fill="${bodyFill}"/>`);
      bParts.push(`<rect x="${x + 6}" y="${y - 12}" width="8" height="6" fill="${theme.buildingEdge}"/>`);
    } else {
      // Flat roof with tiny AC unit
      bParts.push(`<rect x="${x + 3}" y="${y - 4}" width="6" height="4" fill="${theme.buildingEdge}"/>`);
    }

    // Main building body + pixel shading edge + roof cornice
    bParts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bodyFill}"/>`);
    bParts.push(`<rect x="${x + w - 2}" y="${y}" width="2" height="${h}" fill="#000000" opacity="0.22"/>`);
    bParts.push(`<rect x="${x}" y="${y}" width="${w}" height="2" fill="${theme.buildingEdge}"/>`);

    // Windows grid: 3px x 4px, 3 columns (dx = 3, 8, 13), every 8px vertically
    // Batch static windows into compact <path> per color for tiny SVG size & fast rendering
    let offPath = '';
    let onPath = '';
    let onAltPath = '';
    for (let wy = y + 6; wy <= GROUND_Y - 12; wy += 8) {
      for (const dx of [3, 8, 13]) {
        const wx = x + dx;
        const isLit = rng() < theme.litRatio;
        if (isLit) {
          const isMainLit = rng() > 0.25;
          const winColor = isMainLit ? theme.windowOn : theme.windowOnAlt;
          if (canFlicker && flickerCount < MAX_FLICKER && rng() < 0.14) {
            flickerCount += 1;
            const dur = (5 + rng() * 9).toFixed(1);
            const del = (rng() * 10).toFixed(1);
            bParts.push(
              `<rect class="wf" x="${wx}" y="${wy}" width="3" height="4" fill="${winColor}" style="animation-duration:${dur}s;animation-delay:${del}s"/>`
            );
          } else if (isMainLit) {
            onPath += `M${wx},${wy}h3v4h-3z`;
          } else {
            onAltPath += `M${wx},${wy}h3v4h-3z`;
          }
        } else {
          offPath += `M${wx},${wy}h3v4h-3z`;
        }
      }
    }
    if (offPath) bParts.push(`<path d="${offPath}" fill="${theme.windowOff}"/>`);
    if (onPath) bParts.push(`<path d="${onPath}" fill="${theme.windowOn}"/>`);
    if (onAltPath) bParts.push(`<path d="${onAltPath}" fill="${theme.windowOnAlt}"/>`);

    // Ground floor doorway
    bParts.push(`<rect x="${x + 7}" y="${GROUND_Y - 6}" width="4" height="6" fill="${theme.windowOff}"/>`);

    const delay = (0.6 + i * 0.045).toFixed(3);
    buildings.push(`<g class="b" style="animation-delay:${delay}s">${bParts.join('')}</g>`);
  }

  return `<g class="city-layer">${buildings.join('')}</g>`;
}
