import { escapeXml, formatNum } from './util.js';
import { card } from './deck.js';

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

function f1(n) {
  return n.toFixed(1);
}

export function renderIsoCity({ data, x = 20, y = 628, w = 756, h = 500 }) {
  const gh = data?.github ?? null;
  const calendar = Array.isArray(gh?.calendar) ? gh.calendar : null;

  // Isometric basis constants
  const Wx = 11.5;
  const Wy = 3.8;
  const Dx = -9.5;
  const Dy = 5.5;
  const Ox = x + 84;
  const Oy = y + 215;

  const pt = (wk, dy) => ({
    x: Ox + wk * Wx + dy * Dx,
    y: Oy + wk * Wy + dy * Dy,
  });

  // Base plane corners
  const P0 = pt(0, 0);
  const P1 = pt(53, 0);
  const P2 = pt(53, 7);
  const P3 = pt(0, 7);

  const basePoly = `${f1(P0.x)},${f1(P0.y)} ${f1(P1.x)},${f1(P1.y)} ${f1(P2.x)},${f1(P2.y)} ${f1(P3.x)},${f1(P3.y)}`;
  const slabLeft = `${f1(P3.x)},${f1(P3.y)} ${f1(P2.x)},${f1(P2.y)} ${f1(P2.x)},${f1(P2.y + 6)} ${f1(P3.x)},${f1(P3.y + 6)}`;
  const slabRight = `${f1(P1.x)},${f1(P1.y)} ${f1(P2.x)},${f1(P2.y)} ${f1(P2.x)},${f1(P2.y + 6)} ${f1(P1.x)},${f1(P1.y + 6)}`;

  // Grid lines as a single compact <path>
  let gridD = '';
  for (let wk = 0; wk <= 53; wk += 1) {
    const a = pt(wk, 0);
    const b = pt(wk, 7);
    gridD += `M${f1(a.x)},${f1(a.y)}L${f1(b.x)},${f1(b.y)}`;
  }
  for (let dy = 0; dy <= 7; dy += 1) {
    const a = pt(0, dy);
    const b = pt(53, dy);
    gridD += `M${f1(a.x)},${f1(a.y)}L${f1(b.x)},${f1(b.y)}`;
  }

  const headerRight = `
    <circle cx="${x + 558}" cy="${y + 22}" r="3.5" fill="#22d3ee" class="pulse" filter="url(#glow)"/>
    <text x="${x + 736}" y="${y + 26}" text-anchor="end" font-family="'JB', monospace" font-size="11" fill="#7dd3fc" letter-spacing="1.5">LIVE · LAST 365 DAYS</text>
  `;

  const baseScene = `
    <polygon points="${slabLeft}" fill="#070b14"/>
    <polygon points="${slabRight}" fill="#070b14"/>
    <polygon points="${basePoly}" fill="#0f172a" opacity="0.9"/>
    <path d="${gridD}" fill="none" stroke="#22d3ee" stroke-opacity="0.12" stroke-width="0.6"/>
  `;

  if (!gh || !calendar) {
    const emptyBody = `
      ${baseScene}
      <text x="${x + w / 2}" y="${y + 255}" text-anchor="middle" font-family="'SG', sans-serif" font-size="28" fill="#8b9bb4">--</text>
      <text x="${x + w / 2}" y="${y + 282}" text-anchor="middle" font-family="'JB', monospace" font-size="11" fill="#64748b" letter-spacing="1.5">contribution data unavailable</text>
    `;
    return card(x, y, w, h, 'CONTRIBUTION CITY · 3D', '5.0', emptyBody, headerRight);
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
  const peak = gh.peak ?? (activeCells.length ? activeCells.reduce((best, c) => (c.count >= best.count ? c : best)) : null);
  const effectiveMax = Math.max(1, maxCount);

  // Painter's order: ascending by w + d, then by w
  activeCells.sort((a, b) => (a.w + a.d) - (b.w + b.d) || a.w - b.w);

  const Wpx = 0.78 * Wx;
  const Wpy = 0.78 * Wy;
  const Dpx = 0.78 * Dx;
  const Dpy = 0.78 * Dy;
  const padX = 0.11 * (Wx + Dx);
  const padY = 0.11 * (Wy + Dy);

  const buildings = activeCells
    .map((cell) => {
      const bh = Math.round(6 + Math.sqrt(cell.count / effectiveMax) * 104);
      const ratio = cell.count / effectiveMax;
      const lvl = ratio > 0.75 ? 4 : ratio > 0.5 ? 3 : ratio > 0.25 ? 2 : 1;

      const ax = Ox + cell.w * Wx + cell.d * Dx + padX;
      const ay = Oy + cell.w * Wy + cell.d * Dy + padY;
      const bx = ax + Wpx;
      const by = ay + Wpy;
      const cx = ax + Wpx + Dpx;
      const cy = ay + Wpy + Dpy;
      const ex = ax + Dpx;
      const ey = ay + Dpy;

      const ay2 = ay - bh;
      const by2 = by - bh;
      const cy2 = cy - bh;
      const ey2 = ey - bh;

      const topD = `M${f1(ax)},${f1(ay2)}L${f1(bx)},${f1(by2)}L${f1(cx)},${f1(cy2)}L${f1(ex)},${f1(ey2)}Z`;
      const leftD = `M${f1(ex)},${f1(ey)}L${f1(cx)},${f1(cy)}L${f1(cx)},${f1(cy2)}L${f1(ex)},${f1(ey2)}Z`;
      const rightD = `M${f1(bx)},${f1(by)}L${f1(cx)},${f1(cy)}L${f1(cx)},${f1(cy2)}L${f1(bx)},${f1(by2)}Z`;

      let beacon = '';
      if (peak && cell.date === peak.date) {
        const tcx = (ax + cx) / 2;
        const tcy = (ay2 + cy2) / 2 - 6;
        beacon = `<circle cx="${f1(tcx)}" cy="${f1(tcy)}" r="3" fill="#f0abfc" class="pulse" filter="url(#glow)"/>`;
      }

      const delay = (5.4 + cell.w * 0.03).toFixed(2);
      return `<g class="bx" style="animation-delay:${delay}s"><path class="l${lvl}" d="${leftD}"/><path class="r${lvl}" d="${rightD}"/><path class="t${lvl}" d="${topD}"/>${beacon}</g>`;
    })
    .join('');

  // Month labels along front-left edge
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
      // Avoid crowding week 0 if week 1 immediately starts a new month
      const nextYm = calendar[wk + 1]?.[0]?.date?.slice(0, 7);
      if (wk === 0 && nextYm && nextYm !== ym) continue;
      if (wk - lastLabelW >= 3) {
        lastLabelW = wk;
        const p = pt(wk, 7);
        monthLabels.push(
          `<text x="${f1(p.x - 4)}" y="${f1(p.y + 16)}" font-family="'JB', monospace" font-size="10" fill="#64748b">${MONTHS[mIdx]}</text>`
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
  const subtitleX = x + 20 + contribStr.length * 20 + 12;
  const peakText = peak
    ? `PEAK ${peak.count} · ${formatShortDate(peak.date)}`
    : 'PEAK 0';

  // Legend squares (level 0 + levels 1..4 top colors)
  const legendColors = ['#1e293b', '#67e8f9', '#60a5fa', '#a78bfa', '#f0abfc'];
  const legendSquares = legendColors
    .map(
      (col, idx) =>
        `<rect x="${x + 62 + idx * 14}" y="${y + 469}" width="10" height="10" rx="2" fill="${col}"/>`
    )
    .join('');

  const body = `
    <!-- Subheader -->
    <text x="${x + 20}" y="${y + 78}" font-family="'SG', sans-serif" font-size="32" fill="#e6edf7">${escapeXml(contribStr)}</text>
    <text x="${subtitleX}" y="${y + 76}" font-family="'SG', sans-serif" font-size="15" fill="#8b9bb4">contributions in the last year</text>
    <text x="${x + 736}" y="${y + 64}" text-anchor="end" font-family="'JB', monospace" font-size="11" fill="#a78bfa" letter-spacing="1.2">${escapeXml(peakText)}</text>
    <text x="${x + 736}" y="${y + 82}" text-anchor="end" font-family="'JB', monospace" font-size="11" fill="#8b9bb4" letter-spacing="1.2">ACTIVE DAYS ${activeDays}</text>

    <!-- 3D Base Plane & Isometric Buildings -->
    ${baseScene}
    ${buildings}
    ${monthLabels.join('')}

    <!-- Bottom-left Insights Block -->
    <text x="${x + 24}" y="${y + 390}" font-family="'JB', monospace" font-size="10" fill="#64748b" letter-spacing="1.5">BUSIEST WEEKDAY</text>
    <text x="${x + 24}" y="${y + 408}" font-family="'SG', sans-serif" font-size="14" fill="#e6edf7">${escapeXml(busiestName)}</text>
    <text x="${x + 24}" y="${y + 430}" font-family="'JB', monospace" font-size="10" fill="#64748b" letter-spacing="1.5">AVG / ACTIVE DAY</text>
    <text x="${x + 24}" y="${y + 448}" font-family="'SG', sans-serif" font-size="14" fill="#e6edf7">${escapeXml(avgActive)}</text>

    <!-- Legend -->
    <text x="${x + 24}" y="${y + 478}" font-family="'JB', monospace" font-size="10" fill="#64748b" letter-spacing="1.2">LESS</text>
    ${legendSquares}
    <text x="${x + 136}" y="${y + 478}" font-family="'JB', monospace" font-size="10" fill="#64748b" letter-spacing="1.2">MORE</text>

    <!-- Ambient Scan Shimmer -->
    <g clip-path="url(#cityClip)">
      <rect class="scan" x="${x - 150}" y="${y}" width="120" height="${h}" fill="url(#scanGrad)"/>
    </g>
  `;

  return card(x, y, w, h, 'CONTRIBUTION CITY · 3D', '5.0', body, headerRight);
}
