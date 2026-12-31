import { escapeXml, formatNum, mulberry32 } from './util.js';
import { pixelBox } from './deck.js';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function formatShortDate(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return '';
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (m < 0 || m > 11 || Number.isNaN(d)) return '';
  return `${MONTHS[m]} ${d}`;
}

function rInt(n) {
  return Math.round(n);
}

/**
 * Render an isometric 3D prism with integer pixel coordinates for authentic crispEdges pixel art.
 * Base corners: A (back), B = A + Wv (right), C = A + Wv + Dv (front), E = A + Dv (left).
 */
function buildPrismPaths(ax, ay, wx, wy, dx, dy, h, lvl, withRecessedRoof = false) {
  const bx = ax + wx;
  const by = ay + wy;
  const cx = ax + wx + dx;
  const cy = ay + wy + dy;
  const ex = ax + dx;
  const ey = ay + dy;

  const ay2 = ay - h;
  const by2 = by - h;
  const cy2 = cy - h;
  const ey2 = ey - h;

  const ih = rInt(h);
  const leftD = `M${rInt(ex)},${rInt(ey)}L${rInt(cx)},${rInt(cy)}v-${ih}L${rInt(ex)},${rInt(ey2)}Z`;
  const rightD = `M${rInt(bx)},${rInt(by)}L${rInt(cx)},${rInt(cy)}v-${ih}L${rInt(bx)},${rInt(by2)}Z`;
  const topD = `M${rInt(ax)},${rInt(ay2)}L${rInt(bx)},${rInt(by2)}L${rInt(cx)},${rInt(cy2)}L${rInt(ex)},${rInt(ey2)}Z`;

  let innerSvg = '';
  if (withRecessedRoof) {
    const ins = 0.22;
    const iax = ax + ins * (wx + dx);
    const iay = ay2 + ins * (wy + dy);
    const iwx = wx * (1 - 2 * ins);
    const iwy = wy * (1 - 2 * ins);
    const idx = dx * (1 - 2 * ins);
    const idy = dy * (1 - 2 * ins);
    const innerD =
      `M${rInt(iax)},${rInt(iay)}` +
      `L${rInt(iax + iwx)},${rInt(iay + iwy)}` +
      `L${rInt(iax + iwx + idx)},${rInt(iay + iwy + idy)}` +
      `L${rInt(iax + idx)},${rInt(iay + idy)}Z`;
    innerSvg = `<path class="i${lvl}" d="${innerD}"/>`;
  }

  return (
    `<path class="l${lvl}" d="${leftD}"/>` +
    `<path class="r${lvl}" d="${rightD}"/>` +
    `<path class="t${lvl}" d="${topD}"/>` +
    innerSvg
  );
}

/**
 * Append isometric pixel windows on the front-left (E->C) and front-right (C->B) walls.
 * Uses compact integer relative subpaths (`l2,1v3l-2,-1z` and `l2,-1v3l-2,1z`).
 */
function appendWallWindows(ax, ay, wx, wy, dx, dy, h, cols, rowStep, litProb, rng, buckets, skipUnlit = false) {
  if (h < 13) return;
  const ex = ax + dx;
  const ey = ay + dy;
  const cx = ax + wx + dx;
  const cy = ay + wy + dy;

  const uPositions = cols === 1 ? [0.36] : [0.17, 0.57];

  for (let ry = 4; ry <= h - 5; ry += rowStep) {
    // Front-left wall runs from E to C along (+wx, +wy)
    for (const u of uPositions) {
      const px = rInt(ex + u * wx);
      const py = rInt(ey - h + ry + u * wy);
      const sub = `M${px},${py}l2,1v3l-2,-1z`;
      if (rng() < litProb) {
        if (rng() > 0.28) buckets.on += sub;
        else buckets.alt += sub;
      } else if (!skipUnlit) {
        buckets.off += sub;
      }
    }
    // Front-right wall runs from C to B along (-dx, -dy)
    for (const u of uPositions) {
      const px = rInt(cx + u * -dx);
      const py = rInt(cy - h + ry + u * -dy);
      const sub = `M${px},${py}l2,-1v3l-2,1z`;
      if (rng() < litProb) {
        if (rng() > 0.28) buckets.on += sub;
        else buckets.alt += sub;
      } else if (!skipUnlit) {
        buckets.off += sub;
      }
    }
  }
}

export function renderIsoCity({ data, theme, x = 20, y = 628, w = 752, h = 500 }) {
  const gh = data?.github ?? null;
  const calendar = Array.isArray(gh?.calendar) ? gh.calendar : null;

  // Pixel-friendly 2:1 / 2.6:1 isometric grid vectors
  const Wx = 11.2;
  const Wy = 4.2;
  const Dx = -9.6;
  const Dy = 4.8;
  const Ox = x + 96;
  const Oy = y + 202;

  const pt = (wk, dy) => ({
    x: Ox + wk * Wx + dy * Dx,
    y: Oy + wk * Wy + dy * Dy,
  });

  // Base city block corners + 8px chunky 3D pixel foundation curb
  const P0 = pt(0, 0);
  const P1 = pt(53, 0);
  const P2 = pt(53, 7);
  const P3 = pt(0, 7);

  const slabH = 8;
  const basePoly = `${rInt(P0.x)},${rInt(P0.y)} ${rInt(P1.x)},${rInt(P1.y)} ${rInt(P2.x)},${rInt(P2.y)} ${rInt(P3.x)},${rInt(P3.y)}`;
  const slabLeft = `${rInt(P3.x)},${rInt(P3.y)} ${rInt(P2.x)},${rInt(P2.y)} ${rInt(P2.x)},${rInt(P2.y + slabH)} ${rInt(P3.x)},${rInt(P3.y + slabH)}`;
  const slabRight = `${rInt(P1.x)},${rInt(P1.y)} ${rInt(P2.x)},${rInt(P2.y)} ${rInt(P2.x)},${rInt(P2.y + slabH)} ${rInt(P1.x)},${rInt(P1.y + slabH)}`;
  const curbLipLeft = `${rInt(P3.x)},${rInt(P3.y)} ${rInt(P2.x)},${rInt(P2.y)} ${rInt(P2.x)},${rInt(P2.y + 2)} ${rInt(P3.x)},${rInt(P3.y + 2)}`;
  const curbLipRight = `${rInt(P1.x)},${rInt(P1.y)} ${rInt(P2.x)},${rInt(P2.y)} ${rInt(P2.x)},${rInt(P2.y + 2)} ${rInt(P1.x)},${rInt(P1.y + 2)}`;

  // Pixel lot grid lines
  let gridD = '';
  for (let wk = 0; wk <= 53; wk += 1) {
    const a = pt(wk, 0);
    const b = pt(wk, 7);
    gridD += `M${rInt(a.x)},${rInt(a.y)}L${rInt(b.x)},${rInt(b.y)}`;
  }
  for (let dy = 0; dy <= 7; dy += 1) {
    const a = pt(0, dy);
    const b = pt(53, dy);
    gridD += `M${rInt(a.x)},${rInt(a.y)}L${rInt(b.x)},${rInt(b.y)}`;
  }

  // 3D isometric pixel cube icon in header
  const ix = x + 14;
  const iy = y + 10;
  const iconSvg =
    `<polygon points="${ix + 7},${iy} ${ix + 14},${iy + 3} ${ix + 7},${iy + 7} ${ix},${iy + 3}" fill="${theme.accentAlt}"/>` +
    `<polygon points="${ix},${iy + 3} ${ix + 7},${iy + 7} ${ix + 7},${iy + 15} ${ix},${iy + 11}" fill="${theme.accent}"/>` +
    `<polygon points="${ix + 14},${iy + 3} ${ix + 7},${iy + 7} ${ix + 7},${iy + 15} ${ix + 14},${iy + 11}" fill="${theme.panelBorder}"/>`;

  const headerRight =
    `<rect x="${x + w - 186}" y="${y + 13}" width="6" height="6" fill="${theme.accent}" class="beacon-soft"/>` +
    `<text x="${x + w - 14}" y="${y + 23}" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.textDim}">LIVE · LAST 365 DAYS</text>`;

  const baseScene = `
    <polygon points="${slabLeft}" fill="${theme.isoSlabLeft}"/>
    <polygon points="${slabRight}" fill="${theme.isoSlabRight}"/>
    <polygon points="${basePoly}" fill="${theme.isoLot}"/>
    <path d="${gridD}" fill="none" stroke="${theme.isoGrid}" stroke-width="1" opacity="0.55"/>
    <polygon points="${curbLipLeft}" fill="${theme.buildingEdge}" opacity="0.7"/>
    <polygon points="${curbLipRight}" fill="${theme.panelBorder}" opacity="0.7"/>
  `;

  if (!gh || !calendar) {
    const emptyBody = `
      ${baseScene}
      <text x="${x + w / 2}" y="${y + 255}" text-anchor="middle" font-family="'PS2P', monospace" font-size="22" fill="${theme.textDim}">--</text>
      <text x="${x + w / 2}" y="${y + 286}" text-anchor="middle" font-family="'VT', monospace" font-size="20" fill="${theme.textDim}">CONTRIBUTION DATA UNAVAILABLE</text>
    `;
    return pixelBox({
      x,
      y,
      w,
      h,
      title: '3D CONTRIBUTION CITY',
      theme,
      iconSvg,
      delaySec: '5.0',
      headerRight,
      body: emptyBody,
    });
  }

  // Gather active days & insights
  const activeCells = [];
  const weekdayTotals = Array(7).fill(0);
  let maxCount = 0;

  for (let wk = 0; wk < calendar.length; wk += 1) {
    const week = calendar[wk] ?? [];
    for (const day of week) {
      const count = day?.count ?? 0;
      const wd = day?.weekday ?? 0;
      if (wd >= 0 && wd < 7) weekdayTotals[wd] += count;
      if (count > 0) {
        if (count > maxCount) maxCount = count;
        activeCells.push({ w: wk, d: wd, count, date: day.date });
      }
    }
  }

  const activeDays = activeCells.length;
  const peak =
    gh.peak ??
    (activeCells.length
      ? activeCells.reduce((best, c) => (c.count >= best.count ? c : best))
      : null);
  const effectiveMax = Math.max(1, maxCount);

  // Painter's topological draw order: ascending by w + d, then by w
  activeCells.sort((a, b) => a.w + a.d - (b.w + b.d) || a.w - b.w);

  const Wpx = 0.82 * Wx;
  const Wpy = 0.82 * Wy;
  const Dpx = 0.82 * Dx;
  const Dpy = 0.82 * Dy;
  const padX = 0.09 * (Wx + Dx);
  const padY = 0.09 * (Wy + Dy);

  // Base window lighting probability per phase (boosted slightly so 3D city windows always read clearly)
  const baseLit = Math.max(0.28, theme.litRatio);
  const denseCity = activeDays > 140;
  const baseCols = denseCity ? 1 : 2;
  const rowStep = denseCity ? 10 : 7;

  const buildings = activeCells
    .map((cell) => {
      const bh = Math.round(10 + Math.sqrt(cell.count / effectiveMax) * 102);
      const ratio = cell.count / effectiveMax;
      const lvl = ratio > 0.75 ? 4 : ratio > 0.5 ? 3 : ratio > 0.25 ? 2 : 1;

      const rng = mulberry32(cell.w * 131 + cell.d * 37 + 7988);
      const arch = Math.floor(rng() * 5); // 5 unique architectural designs
      const isPeak = Boolean(peak && cell.date === peak.date);
      const litProb = Math.min(0.85, baseLit + lvl * 0.08);

      const ax = Ox + cell.w * Wx + cell.d * Dx + padX;
      const ay = Oy + cell.w * Wy + cell.d * Dy + padY;

      const winBuckets = { on: '', alt: '', off: '' };
      let geomSvg = '';
      let extraRoofSvg = '';

      if (isPeak) {
        // Peak Landmark Skyscraper: 2-tier stepped tower + tall pixel radio spire + blinking red pixel beacon
        const h1 = Math.max(12, Math.round(bh * 0.68));
        const h2 = Math.max(8, bh - h1);
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, baseCols, rowStep, litProb, rng, winBuckets, denseCity);

        const s = 0.66;
        const off = (1 - s) / 2;
        const ax2 = ax + off * (Wpx + Dpx);
        const ay2 = ay - h1 + off * (Wpy + Dpy);
        const w2x = Wpx * s;
        const w2y = Wpy * s;
        const d2x = Dpx * s;
        const d2y = Dpy * s;
        geomSvg += buildPrismPaths(ax2, ay2, w2x, w2y, d2x, d2y, h2, lvl, true);
        appendWallWindows(ax2, ay2, w2x, w2y, d2x, d2y, h2, 1, rowStep, litProb, rng, winBuckets, denseCity);

        const topCx = rInt(ax2 + 0.5 * (w2x + d2x));
        const topCy = rInt(ay2 - h2 + 0.5 * (w2y + d2y));
        extraRoofSvg =
          `<rect x="${topCx - 1}" y="${topCy - 16}" width="2" height="16" fill="${theme.buildingEdge}"/>` +
          `<rect x="${topCx - 3}" y="${topCy - 10}" width="6" height="2" fill="${theme.buildingEdge}"/>` +
          `<g class="beacon">` +
          `<rect x="${topCx - 4}" y="${topCy - 21}" width="8" height="8" fill="#ff3b5c" opacity="0.35"/>` +
          `<rect x="${topCx - 2}" y="${topCy - 19}" width="4" height="4" fill="#ff3b5c"/>` +
          `</g>`;
      } else if (arch === 1 && bh >= 32) {
        // Archetype 1: Two-tier setback skyscraper
        const h1 = Math.round(bh * 0.62);
        const h2 = bh - h1;
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, baseCols, rowStep, litProb, rng, winBuckets, denseCity);

        const s = 0.64;
        const off = (1 - s) / 2;
        const ax2 = ax + off * (Wpx + Dpx);
        const ay2 = ay - h1 + off * (Wpy + Dpy);
        geomSvg += buildPrismPaths(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, h2, lvl, true);
        appendWallWindows(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, h2, 1, rowStep, litProb, rng, winBuckets, denseCity);
      } else if (arch === 2 && bh >= 20) {
        // Archetype 2: High-rise with 3D rooftop penthouse / AC mechanical box
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, true);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, baseCols, rowStep, litProb, rng, winBuckets, denseCity);

        const s = 0.44;
        const ax2 = ax + 0.22 * (Wpx + Dpx);
        const ay2 = ay - bh + 0.22 * (Wpy + Dpy);
        extraRoofSvg = buildPrismPaths(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, 5, lvl, false);
      } else if (arch === 3 && bh >= 24) {
        // Archetype 3: Stepped crown + pixel radio antenna mast
        const h1 = bh - 5;
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, baseCols, rowStep, litProb, rng, winBuckets, denseCity);

        const s = 0.68;
        const off = (1 - s) / 2;
        const ax2 = ax + off * (Wpx + Dpx);
        const ay2 = ay - h1 + off * (Wpy + Dpy);
        geomSvg += buildPrismPaths(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, 5, lvl, false);

        const topCx = rInt(ax + 0.5 * (Wpx + Dpx));
        const topCy = rInt(ay - bh + 0.5 * (Wpy + Dpy));
        const antH = 9 + Math.floor(rng() * 6);
        extraRoofSvg =
          `<rect x="${topCx - 1}" y="${topCy - antH}" width="2" height="${antH}" fill="${theme.buildingEdge}"/>` +
          `<rect x="${topCx - 2}" y="${topCy - Math.floor(antH * 0.6)}" width="4" height="1" fill="${theme.accentAlt}"/>`;
      } else if (arch === 4 && bh >= 20) {
        // Archetype 4: Recessed parapet tower with twin pixel roof vents / water tank
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, true);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, baseCols, rowStep, litProb, rng, winBuckets, denseCity);

        const v1x = ax + 0.24 * Wpx + 0.3 * Dpx;
        const v1y = ay - bh + 0.24 * Wpy + 0.3 * Dpy;
        extraRoofSvg = buildPrismPaths(v1x, v1y, Wpx * 0.32, Wpy * 0.32, Dpx * 0.32, Dpy * 0.32, 4, lvl, false);
      } else {
        // Archetype 0 / low-rise pixel building with recessed parapet roof
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, bh >= 14);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, baseCols, rowStep, litProb, rng, winBuckets, denseCity);
      }

      let winSvg = '';
      if (winBuckets.off) winSvg += `<path class="wo" d="${winBuckets.off}"/>`;
      if (winBuckets.on) winSvg += `<path class="wn" d="${winBuckets.on}"/>`;
      if (winBuckets.alt) winSvg += `<path class="wa" d="${winBuckets.alt}"/>`;

      const delay = (5.4 + cell.w * 0.03).toFixed(2);
      return `<g class="bx" style="animation-delay:${delay}s">${geomSvg}${winSvg}${extraRoofSvg}</g>`;
    })
    .join('');

  // Month labels along front-left sidewalk edge
  const monthLabels = [];
  let prevMonth = '';
  let lastLabelW = -10;
  for (let wk = 0; wk < calendar.length; wk += 1) {
    const firstDate = calendar[wk]?.[0]?.date;
    if (!firstDate) continue;
    const ym = firstDate.slice(0, 7);
    const mIdx = Number(firstDate.slice(5, 7)) - 1;
    if (ym !== prevMonth && mIdx >= 0 && mIdx <= 11) {
      prevMonth = ym;
      const nextYm = calendar[wk + 1]?.[0]?.date?.slice(0, 7);
      if (wk === 0 && nextYm && nextYm !== ym) continue;
      if (wk - lastLabelW >= 3) {
        lastLabelW = wk;
        const p = pt(wk, 7);
        monthLabels.push(
          `<text x="${rInt(p.x - 4)}" y="${rInt(p.y + 22)}" font-family="'VT', monospace" font-size="17" fill="${theme.textDim}">${MONTHS[mIdx]}</text>`
        );
      }
    }
  }

  // Busiest weekday & avg/active day
  let busiestIdx = -1;
  let busiestVal = 0;
  for (let i = 0; i < 7; i += 1) {
    if (weekdayTotals[i] > busiestVal) {
      busiestVal = weekdayTotals[i];
      busiestIdx = i;
    }
  }
  const busiestName = busiestIdx >= 0 ? WEEKDAYS[busiestIdx] : '--';
  const avgActive = activeDays > 0 ? ((gh.contributionsYear ?? 0) / activeDays).toFixed(1) : '0.0';

  const contribStr = formatNum(gh.contributionsYear);
  const subtitleX = x + 22 + contribStr.length * 22 + 10;
  const peakText = peak ? `PEAK ${peak.count} · ${formatShortDate(peak.date)}` : 'PEAK 0';

  // 3D-beveled pixel legend squares (empty lot + 4 building tiers)
  const legendSwatches = [
    { top: theme.isoLot, edge: theme.isoGrid, lit: false },
    ...theme.isoTiers.map((t, idx) => ({ top: t.left, edge: t.top, lit: idx >= 2 })),
  ];
  const legendSquares = legendSwatches
    .map((sw, idx) => {
      const sx = x + 58 + idx * 15;
      const sy = y + 467;
      return (
        `<rect x="${sx}" y="${sy}" width="11" height="11" fill="${sw.top}"/>` +
        `<rect x="${sx}" y="${sy}" width="11" height="2" fill="${sw.edge}"/>` +
        `<rect x="${sx}" y="${sy}" width="2" height="11" fill="${sw.edge}"/>` +
        (sw.lit ? `<rect x="${sx + 4}" y="${sy + 5}" width="3" height="3" fill="${theme.windowOn}"/>` : '')
      );
    })
    .join('');

  const body = `
    <!-- Subheader -->
    <text x="${x + 18}" y="${y + 72}" font-family="'PS2P', monospace" font-size="22" fill="${theme.text}">${escapeXml(contribStr)}</text>
    <text x="${subtitleX}" y="${y + 71}" font-family="'VT', monospace" font-size="22" fill="${theme.textDim}">contributions in the last year</text>
    <text x="${x + w - 16}" y="${y + 60}" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.accentAlt}">${escapeXml(peakText)}</text>
    <text x="${x + w - 16}" y="${y + 80}" text-anchor="end" font-family="'VT', monospace" font-size="19" fill="${theme.textDim}">ACTIVE DAYS: ${activeDays}</text>

    <!-- 3D Pixel City Base & Unique Isometric Pixel Buildings -->
    ${baseScene}
    ${buildings}
    ${monthLabels.join('')}

    <!-- Bottom-left Pixel Insights -->
    <text x="${x + 18}" y="${y + 392}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">BUSIEST DAY</text>
    <text x="${x + 18}" y="${y + 412}" font-family="'PS2P', monospace" font-size="11" fill="${theme.text}">${escapeXml(busiestName.toUpperCase())}</text>
    <text x="${x + 18}" y="${y + 436}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">AVG / ACTIVE DAY</text>
    <text x="${x + 18}" y="${y + 456}" font-family="'PS2P', monospace" font-size="11" fill="${theme.accent}">${escapeXml(avgActive)} COMMITS</text>

    <!-- Pixel Legend -->
    <text x="${x + 18}" y="${y + 478}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">LESS</text>
    ${legendSquares}
    <text x="${x + 138}" y="${y + 478}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">MORE</text>
  `;

  return pixelBox({
    x,
    y,
    w,
    h,
    title: '3D CONTRIBUTION CITY',
    theme,
    iconSvg,
    delaySec: '5.0',
    headerRight,
    body,
  });
}
