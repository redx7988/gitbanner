import { escapeXml, formatNum } from './util.js';
import { renderIsoCity } from './isocity.js';

/**
 * Shared 3D-beveled pixel-art frame matching the rooftop billboard & active phase theme.
 */
export function pixelBox({
  x,
  y,
  w,
  h,
  title,
  theme,
  iconSvg = '',
  delaySec = '5.2',
  headerRight = '',
  body = '',
}) {
  const rivets = `M${x + 6},${y + 6}h3v3h-3zM${x + w - 9},${y + 6}h3v3h-3zM${x + 6},${y + h - 9}h3v3h-3zM${x + w - 9},${y + h - 9}h3v3h-3z`;
  const topLeftBevel = `M${x},${y}h${w}v3h-${w - 3}v${h - 3}h-3z`;
  const botRightBevel = `M${x},${y + h - 3}h${w - 3}v-${h - 3}h3v${h}h-${w}z`;
  const insetLines = `M${x + 6},${y + 40}h${w - 12}v1h-${w - 12}zM${x + 6},${y + h - 7}h${w - 12}v1h-${w - 12}z`;

  return `<g class="card" style="animation-delay:${delaySec}s">
    <rect x="${x + 6}" y="${y + 6}" width="${w}" height="${h}" fill="#000" opacity="0.44"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${theme.panelBg}"/>
    <rect x="${x}" y="${y}" width="${w}" height="34" fill="${theme.panelHeaderBg}"/>
    <rect x="${x}" y="${y + 34}" width="${w}" height="2" fill="${theme.panelBorder}"/>
    <path d="${topLeftBevel}" fill="${theme.billboardBorder}"/>
    <path d="${botRightBevel}" fill="${theme.panelBorder}"/>
    <path d="${insetLines}" fill="${theme.panelBorder}" opacity="0.45"/>
    <path d="${rivets}" fill="${theme.accentAlt}"/>
    ${iconSvg}
    <text class="fp" x="${x + 34}" y="${y + 23}" font-size="11" fill="${theme.accent}">${escapeXml(title)}</text>
    ${headerRight}
    ${body}
  </g>`;
}

function renderPixelFlame(x, y) {
  return (
    `<rect x="${x + 4}" y="${y}" width="4" height="3" fill="#ff5722"/>` +
    `<path d="M${x + 2},${y + 3}h8v4h-8zM${x + 2},${y + 11}h8v3h-8z" fill="#ff7b00"/>` +
    `<rect x="${x}" y="${y + 7}" width="12" height="4" fill="#ff9500"/>` +
    `<rect x="${x + 4}" y="${y + 7}" width="4" height="5" fill="#ffe066"/>`
  );
}

function renderGithubCard(gh, theme, config) {
  const x = 790;
  const y = 628;
  const w = 390;
  const h = 164;

  const iconSvg =
    `<path d="M${x + 14},${y + 19}h3v6h-3zM${x + 22},${y + 11}h3v14h-3z" fill="${theme.accentAlt}"/>` +
    `<rect x="${x + 18}" y="${y + 15}" width="3" height="10" fill="${theme.accent}"/>`;

  if (!gh) {
    const empty = `<text class="fp" x="${x + w / 2}" y="${y + 106}" text-anchor="middle" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'GITHUB STATS', theme, iconSvg, delaySec: '5.3', body: empty });
  }

  const last18 = (gh.weeks ?? []).slice(-18);
  const maxW = Math.max(1, ...last18);
  const barStartX = x + w - 122;
  let peakPath = '';
  let activePath = '';
  let idlePath = '';
  for (let idx = 0; idx < last18.length; idx += 1) {
    const val = last18[idx];
    const bx = barStartX + idx * 6;
    const bh = val > 0 ? Math.max(4, Math.round(((val / maxW) * 16) / 2) * 2) : 2;
    const by = y + 26 - bh;
    const seg = `M${bx},${by}h4v${bh}h-4z`;
    if (val === maxW && val > 0) peakPath += seg;
    else if (val > 0) activePath += seg;
    else idlePath += seg;
  }
  const headerBars =
    (idlePath ? `<path d="${idlePath}" fill="${theme.barTrack}"/>` : '') +
    (activePath ? `<path d="${activePath}" fill="${theme.accent}"/>` : '') +
    (peakPath ? `<path d="${peakPath}" fill="${theme.accentAlt}"/>` : '');

  const sinceShort = String(config.joinedYear).slice(-2);
  const curStreak = gh.streaks?.current ?? 0;
  const longStreak = gh.streaks?.longest ?? 0;
  const streakColor = curStreak > 0 ? theme.accentAlt : theme.text;

  const dividers =
    `M${x + 138},${y + 48}h2v44h-2zM${x + 270},${y + 48}h2v44h-2z` +
    `M${x + 14},${y + 98}h${w - 28}v2h-${w - 28}z` +
    `M${x + 138},${y + 106}h2v44h-2zM${x + 270},${y + 106}h2v44h-2z`;

  const body = `
    <path d="${dividers}" fill="${theme.panelBorder}" opacity="0.5"/>
    <text class="fp" x="${x + 18}" y="${y + 68}" font-size="16" fill="${theme.text}">${escapeXml(formatNum(gh.contributionsYear))}</text>
    <text class="fv" x="${x + 18}" y="${y + 88}" font-size="18" fill="${theme.textDim}">CONTRIBS (YR)</text>
    <text class="fp" x="${x + 150}" y="${y + 68}" font-size="16" fill="${theme.accentAlt}">${escapeXml(formatNum(gh.totalCommits))}</text>
    <text class="fv" x="${x + 150}" y="${y + 88}" font-size="18" fill="${theme.textDim}">COMMITS ('${escapeXml(sinceShort)}+)</text>
    <text class="fp" x="${x + 282}" y="${y + 68}" font-size="16" fill="${theme.text}">${escapeXml(formatNum(gh.repos))}</text>
    <text class="fv" x="${x + 282}" y="${y + 88}" font-size="18" fill="${theme.textDim}">PUBLIC REPOS</text>
    ${renderPixelFlame(x + 18, y + 111)}
    <text class="fp" x="${x + 36}" y="${y + 126}" font-size="15" fill="${streakColor}">${curStreak}d</text>
    <text class="fv" x="${x + 18}" y="${y + 147}" font-size="18" fill="${theme.textDim}">CUR STREAK</text>
    <text class="fp" x="${x + 150}" y="${y + 126}" font-size="15" fill="${theme.accent}">${longStreak}d</text>
    <text class="fv" x="${x + 150}" y="${y + 147}" font-size="18" fill="${theme.textDim}">BEST STREAK</text>
    <text class="fp" x="${x + 282}" y="${y + 126}" font-size="15" fill="${theme.text}">${escapeXml(formatNum(gh.prs))}</text>
    <text class="fv" x="${x + 282}" y="${y + 147}" font-size="18" fill="${theme.textDim}">PULL REQS</text>
  `;

  return pixelBox({
    x,
    y,
    w,
    h,
    title: 'GITHUB STATS',
    theme,
    iconSvg,
    delaySec: '5.3',
    headerRight: headerBars,
    body,
  });
}

function renderLanguagesCard(gh, theme) {
  const x = 790;
  const y = 806;
  const w = 390;
  const h = 152;
  const langs = gh?.languages ?? [];

  const iconSvg =
    `<path d="M${x + 14},${y + 13}h3v10h-3zM${x + 17},${y + 11}h3v3h-3zM${x + 17},${y + 22}h3v3h-3z" fill="${theme.accent}"/>` +
    `<rect x="${x + 23}" y="${y + 13}" width="3" height="10" fill="${theme.accentAlt}"/>`;

  if (!gh || langs.length === 0) {
    const empty = `<text class="fp" x="${x + w / 2}" y="${y + 98}" text-anchor="middle" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'TOP LANGUAGES', theme, iconSvg, delaySec: '5.6', body: empty });
  }

  const top = langs.slice(0, 5);
  const sumPct = Math.max(1, top.reduce((s, l) => s + Math.max(0, l.pct), 0));

  const totalBlocks = 44;
  const counts = top.map((l) => Math.max(1, Math.round((l.pct / sumPct) * totalBlocks)));
  let diff = counts.reduce((a, b) => a + b, 0) - totalBlocks;
  while (diff !== 0) {
    let maxIdx = 0;
    for (let i = 1; i < counts.length; i += 1) {
      if (counts[i] > counts[maxIdx]) maxIdx = i;
    }
    if (diff > 0 && counts[maxIdx] > 1) {
      counts[maxIdx] -= 1;
      diff -= 1;
    } else if (diff < 0) {
      counts[maxIdx] += 1;
      diff += 1;
    } else {
      break;
    }
  }

  // Lossless batching: 1 path per language + 1 shared highlight path + 1 shared shadow path
  const barX = x + 19;
  const barY = y + 48;
  let blockIdx = 0;
  let hiPath = '';
  let shPath = '';
  const langPaths = [];

  for (let i = 0; i < top.length; i += 1) {
    let colPath = '';
    for (let k = 0; k < counts[i] && blockIdx < totalBlocks; k += 1) {
      const bx = barX + blockIdx * 8;
      colPath += `M${bx},${barY}h6v12h-6z`;
      hiPath += `M${bx},${barY}h6v2h-6z`;
      shPath += `M${bx},${barY + 10}h6v2h-6z`;
      blockIdx += 1;
    }
    if (colPath) {
      langPaths.push(`<path d="${colPath}" fill="${escapeXml(top[i].color)}"/>`);
    }
  }

  const blocksSvg =
    langPaths.join('') +
    `<path d="${hiPath}" fill="#fff" opacity="0.28"/>` +
    `<path d="${shPath}" fill="#000" opacity="0.25"/>`;

  const colXs = [x + 18, x + 204];
  const pctXs = [x + 184, x + 372];
  const rowYs = [y + 84, y + 108, y + 132];

  const legend = top
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = colXs[col];
      const ly = rowYs[row];
      const px = pctXs[col];
      const name = lang.name.length > 11 ? `${lang.name.slice(0, 10)}.` : lang.name;
      const safeCol = escapeXml(lang.color);
      return (
        `<rect x="${lx + 1}" y="${ly - 10}" width="8" height="8" fill="#000" opacity="0.4"/>` +
        `<rect x="${lx}" y="${ly - 11}" width="8" height="8" fill="${safeCol}"/>` +
        `<rect x="${lx}" y="${ly - 11}" width="3" height="2" fill="#fff" opacity="0.4"/>` +
        `<text class="fv" x="${lx + 14}" y="${ly}" font-size="21" fill="${theme.text}">${escapeXml(name)}</text>` +
        `<text class="fv" x="${px}" y="${ly}" text-anchor="end" font-size="20" fill="${theme.accentAlt}">${lang.pct}%</text>`
      );
    })
    .join('');

  const body = `
    <rect x="${barX - 3}" y="${barY - 3}" width="356" height="18" fill="${theme.billboardBg}"/>
    <rect x="${barX - 3}" y="${barY - 3}" width="356" height="2" fill="${theme.panelBorder}"/>
    <rect x="${barX - 3}" y="${barY + 13}" width="356" height="2" fill="${theme.billboardBorder}" opacity="0.5"/>
    <g class="grow" style="animation-delay:6s">${blocksSvg}</g>
    ${legend}
  `;

  return pixelBox({ x, y, w, h, title: 'TOP LANGUAGES', theme, iconSvg, delaySec: '5.6', body });
}

function renderLeetcodeCard(lc, theme, config) {
  const x = 790;
  const y = 972;
  const w = 390;
  const h = 156;

  const iconSvg = `<path d="M${x + 14},${y + 11}h10v7h-10zM${x + 17},${y + 18}h4v4h-4zM${x + 15},${y + 22}h8v2h-8z" fill="#ffc01e"/>`;

  const hasValidRank = lc?.ranking != null && lc.ranking < 5000000;
  const handleLabel = hasValidRank
    ? `${config.leetcode} · #${formatNum(lc.ranking)}`
    : config.leetcode;
  const headerRight = `<text class="fv" x="${x + w - 14}" y="${y + 23}" text-anchor="end" font-size="19" fill="${theme.textDim}">${escapeXml(handleLabel)}</text>`;

  if (!lc) {
    const empty = `<text class="fp" x="${x + w / 2}" y="${y + 100}" text-anchor="middle" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'LEETCODE · DSA', theme, iconSvg, delaySec: '5.9', headerRight, body: empty });
  }

  const solvedStr = formatNum(lc.solved ?? 0);
  const totalStr = formatNum(lc.totalQuestions ?? 0);

  const bx = x + 16;
  const by = y + 48;
  const bw = 102;
  const bh = 94;
  const badgeSvg = `
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${theme.billboardBg}"/>
    <path d="M${bx},${by}h${bw}v2h-${bw - 2}v${bh - 2}h-2z" fill="#000" opacity="0.5"/>
    <path d="M${bx},${by + bh - 2}h${bw - 2}v-${bh - 2}h2v${bh}h-${bw}z" fill="${theme.panelBorder}"/>
    <path d="M${bx + 5},${by + 5}h3v3h-3zM${bx + bw - 8},${by + 5}h3v3h-3z" fill="${theme.accent}"/>
    <text class="fp" x="${bx + bw / 2}" y="${by + 42}" text-anchor="middle" font-size="20" fill="${theme.text}">${escapeXml(solvedStr)}</text>
    <text class="fv" x="${bx + bw / 2}" y="${by + 64}" text-anchor="middle" font-size="19" fill="${theme.accent}">SOLVED</text>
    <text class="fv" x="${bx + bw / 2}" y="${by + 83}" text-anchor="middle" font-size="17" fill="${theme.textDim}">/${escapeXml(totalStr)}</text>
  `;

  const tiers = [
    { label: 'EASY', count: lc.easy ?? 0, total: lc.easyTotal ?? 1, color: '#00b8a3', ry: y + 62 },
    { label: 'MED', count: lc.medium ?? 0, total: lc.mediumTotal ?? 1, color: '#ffc01e', ry: y + 95 },
    { label: 'HARD', count: lc.hard ?? 0, total: lc.hardTotal ?? 1, color: '#ef4743', ry: y + 128 },
  ];

  // Lossless batching of 24x3 segmented meter blocks into compact paths
  const segments = 24;
  let trackPath = '';
  let hiPath = '';
  const rows = tiers
    .map((t) => {
      const ratio = t.count / Math.max(1, t.total);
      const filled = t.count > 0 ? Math.max(1, Math.min(segments, Math.round(ratio * segments))) : 0;
      let fillPath = '';
      const sy = t.ry + 6;
      for (let i = 0; i < segments; i += 1) {
        const sx = x + 132 + i * 10;
        if (i < filled) {
          fillPath += `M${sx},${sy}h8v8h-8z`;
          hiPath += `M${sx},${sy}h8v2h-8z`;
        } else {
          trackPath += `M${sx},${sy}h8v8h-8z`;
        }
      }
      return (
        `<text class="fv" x="${x + 132}" y="${t.ry}" font-size="20" fill="${t.color}">${t.label}</text>` +
        `<text class="fv" x="${x + 372}" y="${t.ry}" text-anchor="end" font-size="19" fill="${theme.text}">${t.count}<tspan fill="${theme.textDim}">/${t.total}</tspan></text>` +
        (fillPath ? `<path d="${fillPath}" fill="${t.color}"/>` : '')
      );
    })
    .join('');

  const barsOverlay =
    (trackPath ? `<path d="${trackPath}" fill="${theme.barTrack}"/>` : '') +
    (hiPath ? `<path d="${hiPath}" fill="#fff" opacity="0.28"/>` : '');

  return pixelBox({
    x,
    y,
    w,
    h,
    title: 'LEETCODE · DSA',
    theme,
    iconSvg,
    delaySec: '5.9',
    headerRight,
    body: `${badgeSvg}${barsOverlay}${rows}`,
  });
}

function renderDeckFooter({ data, clock, theme, config }) {
  const chipColors = ['#a855f7', '#00599c', '#ffd43b', '#61dafb', '#e2e8f0'];
  let curX = 20;
  const chips = config.tech
    .map((label, idx) => {
      const chipW = Math.max(58, label.length * 10 + 34);
      const dotColor = chipColors[idx % chipColors.length];
      const chip =
        `<rect x="${curX + 3}" y="1147" width="${chipW}" height="24" fill="#000" opacity="0.4"/>` +
        `<rect x="${curX}" y="1144" width="${chipW}" height="24" fill="${theme.panelBg}"/>` +
        `<path d="M${curX},1144h${chipW}v2h-${chipW - 2}v22h-2z" fill="${theme.billboardBorder}"/>` +
        `<path d="M${curX},1166h${chipW - 2}v-22h2v24h-${chipW}z" fill="${theme.panelBorder}"/>` +
        `<rect x="${curX + 9}" y="1153" width="6" height="6" fill="${dotColor}"/>` +
        `<rect x="${curX + 9}" y="1153" width="2" height="2" fill="#fff" opacity="0.45"/>` +
        `<text class="fv" x="${curX + 22}" y="1162" font-size="20" fill="${theme.text}">${escapeXml(label)}</text>`;
      curX += chipW + 10;
      return chip;
    })
    .join('');

  const gh = data?.github ?? null;
  const extras = [];
  if ((gh?.stars ?? 0) > 0) extras.push(`${formatNum(gh.stars)} STARS`);
  if ((gh?.followers ?? 0) > 0) extras.push(`${formatNum(gh.followers)} FOLLOWERS`);
  const prefix = extras.length > 0 ? `${extras.join(' · ')} · ` : '';
  const tzLabel = config.timeZoneLabel || 'IST';
  const rightText = `${prefix}updated ${clock.label} ${tzLabel} · github.com/${config.username}`;

  return `<g class="deck-footer">${chips}<text class="fv" x="1180" y="1162" text-anchor="end" font-size="20" fill="${theme.textDim}">${escapeXml(rightText)}</text></g>`;
}

export function renderDeck({ data, clock, theme, config }) {
  return `<g class="pixel-deck">
    <rect x="0" y="612" width="1200" height="568" fill="${theme.groundBg}"/>
    ${renderIsoCity({ data, theme, x: 20, y: 628, w: 752, h: 500 })}
    ${renderGithubCard(data?.github ?? null, theme, config)}
    ${renderLanguagesCard(data?.github ?? null, theme)}
    ${renderLeetcodeCard(data?.leetcode ?? null, theme, config)}
    ${renderDeckFooter({ data, clock, theme, config })}
  </g>`;
}
