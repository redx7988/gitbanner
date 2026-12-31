import { escapeXml, formatNum, mulberry32 } from './util.js';
import { pixelBox } from './deck.js';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function formatShortDate(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return '';
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (m < 0 || m > 11 || Number.isNaN(d)) return '';
  return `${MONTHS[m]} ${d}`;
}

function formatPopupDate(iso, weekday) {
  if (!iso || typeof iso !== 'string') return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const yr = parts[0];
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  const wd = SHORT_DAYS[weekday] ?? '';
  if (m < 0 || m > 11 || Number.isNaN(d)) return iso;
  return `${MONTHS[m]} ${d}, ${yr}${wd ? ` · ${wd}` : ''}`;
}

function rInt(n) {
  return Math.round(n);
}

function buildPrismPaths(ax, ay, wx, wy, dx, dy, h, lvl, withRecessedRoof = false) {
  const axI = rInt(ax);
  const ayI = rInt(ay);
  const bxI = rInt(ax + wx);
  const byI = rInt(ay + wy);
  const cxI = rInt(ax + wx + dx);
  const cyI = rInt(ay + wy + dy);
  const exI = rInt(ax + dx);
  const eyI = rInt(ay + dy);
  const ih = rInt(h);

  const leftD = `M${exI},${eyI}l${cxI - exI},${cyI - eyI}v-${ih}l${exI - cxI},${eyI - cyI}z`;
  const rightD = `M${bxI},${byI}l${cxI - bxI},${cyI - byI}v-${ih}l${bxI - cxI},${byI - cyI}z`;
  const topD = `M${axI},${ayI - ih}l${bxI - axI},${byI - ayI}l${cxI - bxI},${cyI - byI}l${exI - cxI},${eyI - cyI}z`;

  let innerSvg = '';
  if (withRecessedRoof) {
    const ins = 0.22;
    const i0x = rInt(ax + ins * (wx + dx));
    const i0y = rInt(ay - h + ins * (wy + dy));
    const iwx = wx * (1 - 2 * ins);
    const iwy = wy * (1 - 2 * ins);
    const idx = dx * (1 - 2 * ins);
    const idy = dy * (1 - 2 * ins);
    const i1x = rInt(ax + ins * (wx + dx) + iwx);
    const i1y = rInt(ay - h + ins * (wy + dy) + iwy);
    const i2x = rInt(ax + ins * (wx + dx) + iwx + idx);
    const i2y = rInt(ay - h + ins * (wy + dy) + iwy + idy);
    const i3x = rInt(ax + ins * (wx + dx) + idx);
    const i3y = rInt(ay - h + ins * (wy + dy) + idy);
    const innerD = `M${i0x},${i0y}l${i1x - i0x},${i1y - i0y}l${i2x - i1x},${i2y - i1y}l${i3x - i2x},${i3y - i2y}z`;
    innerSvg = `<path class="i${lvl}" d="${innerD}"/>`;
  }

  return (
    `<path class="l${lvl}" d="${leftD}"/>` +
    `<path class="r${lvl}" d="${rightD}"/>` +
    `<path class="t${lvl}" d="${topD}"/>` +
    innerSvg
  );
}

function makeWinBucket() {
  let d = '';
  let cx = 0;
  let cy = 0;
  return {
    add(px, py, shape) {
      d += d ? `m${px - cx},${py - cy}${shape}` : `M${px},${py}${shape}`;
      cx = px;
      cy = py;
    },
    str() {
      return d;
    },
  };
}

function appendWallWindows(ax, ay, wx, wy, dx, dy, h, cols, litProb, rng, buckets) {
  if (h < 13) return;
  const ex = ax + dx;
  const ey = ay + dy;
  const cx = ax + wx + dx;
  const cy = ay + wy + dy;

  const uPositions = cols === 1 ? [0.36] : [0.17, 0.57];

  for (const u of uPositions) {
    const px = rInt(ex + u * wx);
    const basePy = ey - h + u * wy;
    for (let ry = 4; ry <= h - 5; ry += 7) {
      const py = rInt(basePy + ry);
      if (rng() < litProb) {
        (rng() > 0.28 ? buckets.on : buckets.alt).add(px, py, 'l2,1v3l-2,-1z');
      } else {
        buckets.off.add(px, py, 'l2,1v3l-2,-1z');
      }
    }
  }
  for (const u of uPositions) {
    const px = rInt(cx + u * -dx);
    const basePy = cy - h + u * -dy;
    for (let ry = 4; ry <= h - 5; ry += 7) {
      const py = rInt(basePy + ry);
      if (rng() < litProb) {
        (rng() > 0.28 ? buckets.on : buckets.alt).add(px, py, 'l2,-1v3l-2,1z');
      } else {
        buckets.off.add(px, py, 'l2,-1v3l-2,1z');
      }
    }
  }
}

function buildDayPopup(idx, cell, roofX, roofY, cardX, cardY, cardW, cardH) {
  const pw = 264;
  const ph = 94;
  const px = Math.max(cardX + 12, Math.min(cardX + cardW - pw - 12, roofX - 132));
  let py = roofY - ph - 16;
  const placedAbove = py >= cardY + 42;
  if (!placedAbove) {
    py = Math.min(cardY + cardH - ph - 14, Math.max(cardY + 42, roofY + 14));
  }

  const rawRepos =
    Array.isArray(cell.repos) && cell.repos.length > 0
      ? cell.repos
      : [{ name: 'GitHub Activity', count: cell.count }];

  const displayRepos =
    rawRepos.length <= 3
      ? rawRepos
      : [
          rawRepos[0],
          rawRepos[1],
          {
            name: `+${rawRepos.length - 2} more repos`,
            count: rawRepos.slice(2).reduce((s, r) => s + (r.count ?? 0), 0),
          },
        ];

  // Row 0 bullet is baked into #dayPopFrame; only emit extra bullets for rows 1..2
  let extraBullets = '';
  const repoRows = displayRepos
    .map((r, rIdx) => {
      const ry = 43 + rIdx * 19;
      if (rIdx > 0) extraBullets += `M10,${ry - 8}h4v4h-4z`;
      const label = r.name.length > 25 ? `${r.name.slice(0, 24)}.` : r.name;
      return `<text class="pr" x="20" y="${ry}">${escapeXml(label)}</text><text class="pn" x="252" y="${ry}">${r.count}</text>`;
    })
    .join('');

  const dateTitle = formatPopupDate(cell.date, cell.weekday);
  const countLabel = `${cell.count} ${cell.count === 1 ? 'CONTRIB' : 'CONTRIBS'}`;

  const rx = roofX - px;
  const ry = roofY - py;
  const stemX = Math.max(14, Math.min(pw - 14, rx));
  const stemD = placedAbove
    ? `M${stemX},${ph}V${ry - 4}H${rx}`
    : `M${stemX},0V${ry + 4}H${rx}`;

  return (
    `<g class="dp p${idx}" transform="translate(${px},${py})">` +
    `<path class="pstem" d="${stemD}"/><use href="#pRet" x="${rx}" y="${ry}"/>` +
    `<use href="#dayPopFrame"/>` +
    `<text class="pt" x="10" y="17">${escapeXml(dateTitle)}</text>` +
    `<text class="pc" x="236" y="17">${escapeXml(countLabel)}</text>` +
    (extraBullets ? `<path class="pb" d="${extraBullets}"/>` : '') +
    repoRows +
    `</g>`
  );
}

export function renderIsoCity({ data, theme, x = 20, y = 628, w = 752, h = 500 }) {
  const gh = data?.github ?? null;
  const calendar = Array.isArray(gh?.calendar) ? gh.calendar : null;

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

  const ix = x + 14;
  const iy = y + 10;
  const iconSvg =
    `<polygon points="${ix + 7},${iy} ${ix + 14},${iy + 3} ${ix + 7},${iy + 7} ${ix},${iy + 3}" fill="${theme.accentAlt}"/>` +
    `<polygon points="${ix},${iy + 3} ${ix + 7},${iy + 7} ${ix + 7},${iy + 15} ${ix},${iy + 11}" fill="${theme.accent}"/>` +
    `<polygon points="${ix + 14},${iy + 3} ${ix + 7},${iy + 7} ${ix + 7},${iy + 15} ${ix + 14},${iy + 11}" fill="${theme.panelBorder}"/>`;

  const headerRight =
    `<rect x="${x + w - 186}" y="${y + 13}" width="6" height="6" fill="${theme.accent}" class="beacon-soft"/>` +
    `<text class="fv" x="${x + w - 14}" y="${y + 23}" text-anchor="end" font-size="20" fill="${theme.textDim}">LIVE · LAST 365 DAYS</text>`;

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
      <text class="fp" x="${x + w / 2}" y="${y + 255}" text-anchor="middle" font-size="22" fill="${theme.textDim}">--</text>
      <text class="fv" x="${x + w / 2}" y="${y + 286}" text-anchor="middle" font-size="20" fill="${theme.textDim}">CONTRIBUTION DATA UNAVAILABLE</text>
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
        activeCells.push({
          w: wk,
          d: wd,
          weekday: wd,
          count,
          date: day.date,
          repos: day.repos ?? [],
        });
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

  activeCells.sort((a, b) => a.w + a.d - (b.w + b.d) || a.w - b.w);

  const Wpx = 0.82 * Wx;
  const Wpy = 0.82 * Wy;
  const Dpx = 0.82 * Dx;
  const Dpy = 0.82 * Dy;
  const padX = 0.09 * (Wx + Dx);
  const padY = 0.09 * (Wy + Dy);

  const baseLit = Math.max(0.28, theme.litRatio);
  const popups = [];

  const buildings = activeCells
    .map((cell, idx) => {
      const bh = Math.round(10 + Math.sqrt(cell.count / effectiveMax) * 102);
      const ratio = cell.count / effectiveMax;
      const lvl = ratio > 0.75 ? 4 : ratio > 0.5 ? 3 : ratio > 0.25 ? 2 : 1;

      const rng = mulberry32(cell.w * 131 + cell.d * 37 + 7988);
      const arch = Math.floor(rng() * 5);
      const isPeak = Boolean(peak && cell.date === peak.date);
      const litProb = Math.min(0.85, baseLit + lvl * 0.08);

      const ax = Ox + cell.w * Wx + cell.d * Dx + padX;
      const ay = Oy + cell.w * Wy + cell.d * Dy + padY;

      const winBuckets = {
        on: makeWinBucket(),
        alt: makeWinBucket(),
        off: makeWinBucket(),
      };
      let geomSvg = '';
      let extraRoofSvg = '';

      if (isPeak) {
        const h1 = Math.max(12, Math.round(bh * 0.68));
        const h2 = Math.max(8, bh - h1);
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, 2, litProb, rng, winBuckets);

        const s = 0.66;
        const off = (1 - s) / 2;
        const ax2 = ax + off * (Wpx + Dpx);
        const ay2 = ay - h1 + off * (Wpy + Dpy);
        const w2x = Wpx * s;
        const w2y = Wpy * s;
        const d2x = Dpx * s;
        const d2y = Dpy * s;
        geomSvg += buildPrismPaths(ax2, ay2, w2x, w2y, d2x, d2y, h2, lvl, true);
        appendWallWindows(ax2, ay2, w2x, w2y, d2x, d2y, h2, 1, litProb, rng, winBuckets);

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
        const h1 = Math.round(bh * 0.62);
        const h2 = bh - h1;
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, 2, litProb, rng, winBuckets);

        const s = 0.64;
        const off = (1 - s) / 2;
        const ax2 = ax + off * (Wpx + Dpx);
        const ay2 = ay - h1 + off * (Wpy + Dpy);
        geomSvg += buildPrismPaths(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, h2, lvl, true);
        appendWallWindows(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, h2, 1, litProb, rng, winBuckets);
      } else if (arch === 2 && bh >= 20) {
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, true);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, 2, litProb, rng, winBuckets);

        const s = 0.44;
        const ax2 = ax + 0.22 * (Wpx + Dpx);
        const ay2 = ay - bh + 0.22 * (Wpy + Dpy);
        extraRoofSvg = buildPrismPaths(ax2, ay2, Wpx * s, Wpy * s, Dpx * s, Dpy * s, 5, lvl, false);
      } else if (arch === 3 && bh >= 24) {
        const h1 = bh - 5;
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, lvl, false);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, h1, 2, litProb, rng, winBuckets);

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
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, true);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, 2, litProb, rng, winBuckets);

        const v1x = ax + 0.24 * Wpx + 0.3 * Dpx;
        const v1y = ay - bh + 0.24 * Wpy + 0.3 * Dpy;
        extraRoofSvg = buildPrismPaths(v1x, v1y, Wpx * 0.32, Wpy * 0.32, Dpx * 0.32, Dpy * 0.32, 4, lvl, false);
      } else {
        geomSvg += buildPrismPaths(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, lvl, bh >= 14);
        appendWallWindows(ax, ay, Wpx, Wpy, Dpx, Dpy, bh, 2, litProb, rng, winBuckets);
      }

      let winSvg = '';
      const offD = winBuckets.off.str();
      const onD = winBuckets.on.str();
      const altD = winBuckets.alt.str();
      if (offD) winSvg += `<path class="wo" d="${offD}"/>`;
      if (onD) winSvg += `<path class="wn" d="${onD}"/>`;
      if (altD) winSvg += `<path class="wa" d="${altD}"/>`;

      let hitbox = '';
      if (bh < 24) {
        const hitX = rInt(ax + Dpx - 1);
        const hitTop = rInt(ay - bh - 4);
        const hitBottom = rInt(ay + Wpy + Dpy);
        const hitW = Math.max(10, rInt(Wpx - Dpx + 2));
        const hitH = Math.max(12, hitBottom - hitTop);
        hitbox = `<path class="hb" d="M${hitX},${hitTop}h${hitW}v${hitH}h-${hitW}z"/>`;
      }

      const roofX = rInt(ax + 0.5 * (Wpx + Dpx));
      const roofY = rInt(ay - bh + 0.5 * (Wpy + Dpy));
      popups.push(buildDayPopup(idx, cell, roofX, roofY, x, y, w, h));

      const repoSummary =
        cell.repos.length > 0
          ? cell.repos.map((r) => `${r.name} (${r.count})`).join(', ')
          : 'GitHub';
      const titleTip = `${cell.date} · ${cell.count} · ${repoSummary}`;

      return `<g class="bx w${cell.w} b${idx}" tabindex="0"><title>${escapeXml(titleTip)}</title>${hitbox}${geomSvg}${winSvg}${extraRoofSvg}</g>`;
    })
    .join('');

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
          `<text class="fv" x="${rInt(p.x - 4)}" y="${rInt(p.y + 22)}" font-size="17" fill="${theme.textDim}">${MONTHS[mIdx]}</text>`
        );
      }
    }
  }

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

  const inspectHint =
    activeDays > 0
      ? `<text class="fv dp-hint" x="${x + w - 16}" y="${y + 480}" text-anchor="end" font-size="17" fill="${theme.textDim}">[CLICK BUILDING FOR COMMITS &amp; REPOS]</text>`
      : '';

  // Single shared click-to-dismiss backdrop covering the card (zero per-popup close rects needed)
  const dismissBackdrop = `<rect class="dp-bg" tabindex="-1" x="${x}" y="${y + 36}" width="${w}" height="${h - 36}"/>`;

  const body = `
    <text class="fp" x="${x + 18}" y="${y + 72}" font-size="22" fill="${theme.text}">${escapeXml(contribStr)}</text>
    <text class="fv" x="${subtitleX}" y="${y + 71}" font-size="22" fill="${theme.textDim}">contributions in the last year</text>
    <text class="fv" x="${x + w - 16}" y="${y + 60}" text-anchor="end" font-size="20" fill="${theme.accentAlt}">${escapeXml(peakText)}</text>
    <text class="fv" x="${x + w - 16}" y="${y + 80}" text-anchor="end" font-size="19" fill="${theme.textDim}">ACTIVE DAYS: ${activeDays}</text>

    ${baseScene}
    ${monthLabels.join('')}

    <text class="fv" x="${x + 18}" y="${y + 392}" font-size="18" fill="${theme.textDim}">BUSIEST DAY</text>
    <text class="fp" x="${x + 18}" y="${y + 412}" font-size="11" fill="${theme.text}">${escapeXml(busiestName.toUpperCase())}</text>
    <text class="fv" x="${x + 18}" y="${y + 436}" font-size="18" fill="${theme.textDim}">AVG / ACTIVE DAY</text>
    <text class="fp" x="${x + 18}" y="${y + 456}" font-size="11" fill="${theme.accent}">${escapeXml(avgActive)} COMMITS</text>

    <text class="fv" x="${x + 18}" y="${y + 478}" font-size="18" fill="${theme.textDim}">LESS</text>
    ${legendSquares}
    <text class="fv" x="${x + 138}" y="${y + 478}" font-size="18" fill="${theme.textDim}">MORE</text>

    <g class="iso-interactive">${dismissBackdrop}${buildings}${inspectHint}${popups.join('')}</g>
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
