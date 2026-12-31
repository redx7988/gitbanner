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
  return `<g class="card" style="animation-delay:${delaySec}s">
    <!-- Hard 3D pixel drop shadow -->
    <rect x="${x + 6}" y="${y + 6}" width="${w}" height="${h}" fill="#000000" opacity="0.44"/>
    <!-- Main panel body & header -->
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${theme.panelBg}"/>
    <rect x="${x}" y="${y}" width="${w}" height="34" fill="${theme.panelHeaderBg}"/>
    <!-- Header bottom divider -->
    <rect x="${x}" y="${y + 34}" width="${w}" height="2" fill="${theme.panelBorder}"/>
    <!-- 3D beveled outer pixel border (top/left lit, bottom/right shaded) -->
    <rect x="${x}" y="${y}" width="${w}" height="3" fill="${theme.billboardBorder}"/>
    <rect x="${x}" y="${y}" width="3" height="${h}" fill="${theme.billboardBorder}"/>
    <rect x="${x}" y="${y + h - 3}" width="${w}" height="3" fill="${theme.panelBorder}"/>
    <rect x="${x + w - 3}" y="${y}" width="3" height="${h}" fill="${theme.panelBorder}"/>
    <!-- Subtle inner inset trim -->
    <rect x="${x + 6}" y="${y + 40}" width="${w - 12}" height="1" fill="${theme.panelBorder}" opacity="0.45"/>
    <rect x="${x + 6}" y="${y + h - 7}" width="${w - 12}" height="1" fill="${theme.panelBorder}" opacity="0.45"/>
    <!-- Pixel corner rivets (matching rooftop billboard) -->
    <rect x="${x + 6}" y="${y + 6}" width="3" height="3" fill="${theme.accentAlt}"/>
    <rect x="${x + w - 9}" y="${y + 6}" width="3" height="3" fill="${theme.accentAlt}"/>
    <rect x="${x + 6}" y="${y + h - 9}" width="3" height="3" fill="${theme.accentAlt}"/>
    <rect x="${x + w - 9}" y="${y + h - 9}" width="3" height="3" fill="${theme.accentAlt}"/>
    ${iconSvg}
    <text x="${x + 34}" y="${y + 23}" font-family="'PS2P', monospace" font-size="11" fill="${theme.accent}">${escapeXml(title)}</text>
    ${headerRight}
    ${body}
  </g>`;
}

function renderPixelFlame(x, y) {
  return (
    `<rect x="${x + 4}" y="${y}" width="4" height="3" fill="#ff5722"/>` +
    `<rect x="${x + 2}" y="${y + 3}" width="8" height="4" fill="#ff7b00"/>` +
    `<rect x="${x}" y="${y + 7}" width="12" height="4" fill="#ff9500"/>` +
    `<rect x="${x + 2}" y="${y + 11}" width="8" height="3" fill="#ff7b00"/>` +
    `<rect x="${x + 4}" y="${y + 7}" width="4" height="5" fill="#ffe066"/>`
  );
}

function renderGithubCard(gh, theme, config) {
  const x = 790;
  const y = 628;
  const w = 390;
  const h = 164;

  const iconSvg =
    `<rect x="${x + 14}" y="${y + 19}" width="3" height="6" fill="${theme.accentAlt}"/>` +
    `<rect x="${x + 18}" y="${y + 15}" width="3" height="10" fill="${theme.accent}"/>` +
    `<rect x="${x + 22}" y="${y + 11}" width="3" height="14" fill="${theme.accentAlt}"/>`;

  if (!gh) {
    const empty = `<text x="${x + w / 2}" y="${y + 106}" text-anchor="middle" font-family="'PS2P', monospace" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'GITHUB STATS', theme, iconSvg, delaySec: '5.3', body: empty });
  }

  // 18-week mini pixel bar chart in header right (pure pixel art instead of smooth curve)
  const last18 = (gh.weeks ?? []).slice(-18);
  const maxW = Math.max(1, ...last18);
  const barStartX = x + w - 122;
  const headerBars = last18
    .map((val, idx) => {
      const bx = barStartX + idx * 6;
      const bh = val > 0 ? Math.max(4, Math.round((val / maxW) * 16 / 2) * 2) : 2;
      const by = y + 26 - bh;
      const fill = val === maxW && val > 0 ? theme.accentAlt : val > 0 ? theme.accent : theme.barTrack;
      return `<rect x="${bx}" y="${by}" width="4" height="${bh}" fill="${fill}"/>`;
    })
    .join('');

  const sinceShort = String(config.joinedYear).slice(-2);
  const curStreak = gh.streaks?.current ?? 0;
  const longStreak = gh.streaks?.longest ?? 0;
  const streakColor = curStreak > 0 ? theme.accentAlt : theme.text;

  const body = `
    <!-- Row 1 -->
    <text x="${x + 18}" y="${y + 68}" font-family="'PS2P', monospace" font-size="16" fill="${theme.text}">${escapeXml(formatNum(gh.contributionsYear))}</text>
    <text x="${x + 18}" y="${y + 88}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">CONTRIBS (YR)</text>

    <rect x="${x + 138}" y="${y + 48}" width="2" height="44" fill="${theme.panelBorder}" opacity="0.5"/>

    <text x="${x + 150}" y="${y + 68}" font-family="'PS2P', monospace" font-size="16" fill="${theme.accentAlt}">${escapeXml(formatNum(gh.totalCommits))}</text>
    <text x="${x + 150}" y="${y + 88}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">COMMITS ('${escapeXml(sinceShort)}+)</text>

    <rect x="${x + 270}" y="${y + 48}" width="2" height="44" fill="${theme.panelBorder}" opacity="0.5"/>

    <text x="${x + 282}" y="${y + 68}" font-family="'PS2P', monospace" font-size="16" fill="${theme.text}">${escapeXml(formatNum(gh.repos))}</text>
    <text x="${x + 282}" y="${y + 88}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">PUBLIC REPOS</text>

    <rect x="${x + 14}" y="${y + 98}" width="${w - 28}" height="2" fill="${theme.panelBorder}" opacity="0.5"/>

    <!-- Row 2 -->
    ${renderPixelFlame(x + 18, y + 111)}
    <text x="${x + 36}" y="${y + 126}" font-family="'PS2P', monospace" font-size="15" fill="${streakColor}">${curStreak}d</text>
    <text x="${x + 18}" y="${y + 147}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">CUR STREAK</text>

    <rect x="${x + 138}" y="${y + 106}" width="2" height="44" fill="${theme.panelBorder}" opacity="0.5"/>

    <text x="${x + 150}" y="${y + 126}" font-family="'PS2P', monospace" font-size="15" fill="${theme.accent}">${longStreak}d</text>
    <text x="${x + 150}" y="${y + 147}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">BEST STREAK</text>

    <rect x="${x + 270}" y="${y + 106}" width="2" height="44" fill="${theme.panelBorder}" opacity="0.5"/>

    <text x="${x + 282}" y="${y + 126}" font-family="'PS2P', monospace" font-size="15" fill="${theme.text}">${escapeXml(formatNum(gh.prs))}</text>
    <text x="${x + 282}" y="${y + 147}" font-family="'VT', monospace" font-size="18" fill="${theme.textDim}">PULL REQS</text>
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
    `<rect x="${x + 14}" y="${y + 13}" width="3" height="10" fill="${theme.accent}"/>` +
    `<rect x="${x + 17}" y="${y + 11}" width="3" height="3" fill="${theme.accent}"/>` +
    `<rect x="${x + 17}" y="${y + 22}" width="3" height="3" fill="${theme.accent}"/>` +
    `<rect x="${x + 23}" y="${y + 13}" width="3" height="10" fill="${theme.accentAlt}"/>`;

  if (!gh || langs.length === 0) {
    const empty = `<text x="${x + w / 2}" y="${y + 98}" text-anchor="middle" font-family="'PS2P', monospace" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'TOP LANGUAGES', theme, iconSvg, delaySec: '5.6', body: empty });
  }

  const top = langs.slice(0, 5);
  const sumPct = Math.max(1, top.reduce((s, l) => s + Math.max(0, l.pct), 0));

  // 44 discrete 3D pixel blocks across 352px (6px wide + 2px gap)
  const totalBlocks = 44;
  const counts = top.map((l) => Math.max(1, Math.round((l.pct / sumPct) * totalBlocks)));
  let diff = counts.reduce((a, b) => a + b, 0) - totalBlocks;
  while (diff !== 0) {
    // Adjust largest language bucket so total blocks == 44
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

  const barX = x + 19;
  const barY = y + 48;
  const blockColors = [];
  for (let i = 0; i < top.length; i += 1) {
    for (let k = 0; k < counts[i]; k += 1) {
      blockColors.push(top[i].color);
    }
  }

  const blocksSvg = blockColors
    .slice(0, totalBlocks)
    .map((col, idx) => {
      const bx = barX + idx * 8;
      const safeCol = escapeXml(col);
      return (
        `<rect x="${bx}" y="${barY}" width="6" height="12" fill="${safeCol}"/>` +
        `<rect x="${bx}" y="${barY}" width="6" height="2" fill="#ffffff" opacity="0.28"/>` +
        `<rect x="${bx}" y="${barY + 10}" width="6" height="2" fill="#000000" opacity="0.25"/>`
      );
    })
    .join('');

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
      return `
        <rect x="${lx + 1}" y="${ly - 10}" width="8" height="8" fill="#000000" opacity="0.4"/>
        <rect x="${lx}" y="${ly - 11}" width="8" height="8" fill="${safeCol}"/>
        <rect x="${lx}" y="${ly - 11}" width="3" height="2" fill="#ffffff" opacity="0.4"/>
        <text x="${lx + 14}" y="${ly}" font-family="'VT', monospace" font-size="21" fill="${theme.text}">${escapeXml(name)}</text>
        <text x="${px}" y="${ly}" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.accentAlt}">${lang.pct}%</text>
      `;
    })
    .join('');

  const body = `
    <rect x="${barX - 3}" y="${barY - 3}" width="356" height="18" fill="${theme.billboardBg}"/>
    <rect x="${barX - 3}" y="${barY - 3}" width="356" height="2" fill="${theme.panelBorder}"/>
    <rect x="${barX - 3}" y="${barY + 13}" width="356" height="2" fill="${theme.billboardBorder}" opacity="0.5"/>
    <g class="grow" style="animation-delay:6.0s">${blocksSvg}</g>
    ${legend}
  `;

  return pixelBox({ x, y, w, h, title: 'TOP LANGUAGES', theme, iconSvg, delaySec: '5.6', body });
}

function renderLeetcodeCard(lc, theme, config) {
  const x = 790;
  const y = 972;
  const w = 390;
  const h = 156;

  const iconSvg =
    `<rect x="${x + 14}" y="${y + 11}" width="10" height="7" fill="#ffc01e"/>` +
    `<rect x="${x + 17}" y="${y + 18}" width="4" height="4" fill="#ffc01e"/>` +
    `<rect x="${x + 15}" y="${y + 22}" width="8" height="2" fill="#ffc01e"/>`;

  const hasValidRank = lc?.ranking != null && lc.ranking < 5000000;
  const handleLabel = hasValidRank
    ? `${config.leetcode} · #${formatNum(lc.ranking)}`
    : config.leetcode;
  const headerRight = `<text x="${x + w - 14}" y="${y + 23}" text-anchor="end" font-family="'VT', monospace" font-size="19" fill="${theme.textDim}">${escapeXml(handleLabel)}</text>`;

  if (!lc) {
    const empty = `<text x="${x + w / 2}" y="${y + 100}" text-anchor="middle" font-family="'PS2P', monospace" font-size="20" fill="${theme.textDim}">--</text>`;
    return pixelBox({ x, y, w, h, title: 'LEETCODE · DSA', theme, iconSvg, delaySec: '5.9', headerRight, body: empty });
  }

  const solvedStr = formatNum(lc.solved ?? 0);
  const totalStr = formatNum(lc.totalQuestions ?? 0);

  // Left: 3D recessed pixel badge cartridge (replaces smooth donut circle)
  const bx = x + 16;
  const by = y + 48;
  const bw = 102;
  const bh = 94;
  const badgeSvg = `
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${theme.billboardBg}"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="2" fill="#000000" opacity="0.5"/>
    <rect x="${bx}" y="${by}" width="2" height="${bh}" fill="#000000" opacity="0.5"/>
    <rect x="${bx}" y="${by + bh - 2}" width="${bw}" height="2" fill="${theme.panelBorder}"/>
    <rect x="${bx + bw - 2}" y="${by}" width="2" height="${bh}" fill="${theme.panelBorder}"/>
    <rect x="${bx + 5}" y="${by + 5}" width="3" height="3" fill="${theme.accent}"/>
    <rect x="${bx + bw - 8}" y="${by + 5}" width="3" height="3" fill="${theme.accent}"/>
    <text x="${bx + bw / 2}" y="${by + 42}" text-anchor="middle" font-family="'PS2P', monospace" font-size="20" fill="${theme.text}">${escapeXml(solvedStr)}</text>
    <text x="${bx + bw / 2}" y="${by + 64}" text-anchor="middle" font-family="'VT', monospace" font-size="19" fill="${theme.accent}">SOLVED</text>
    <text x="${bx + bw / 2}" y="${by + 83}" text-anchor="middle" font-family="'VT', monospace" font-size="17" fill="${theme.textDim}">/${escapeXml(totalStr)}</text>
  `;

  const tiers = [
    { label: 'EASY', count: lc.easy ?? 0, total: lc.easyTotal ?? 1, color: '#00b8a3', ry: y + 62 },
    { label: 'MED', count: lc.medium ?? 0, total: lc.mediumTotal ?? 1, color: '#ffc01e', ry: y + 95 },
    { label: 'HARD', count: lc.hard ?? 0, total: lc.hardTotal ?? 1, color: '#ef4743', ry: y + 128 },
  ];

  const segments = 24;
  const rows = tiers
    .map((t) => {
      const ratio = t.count / Math.max(1, t.total);
      const filled = t.count > 0 ? Math.max(1, Math.min(segments, Math.round(ratio * segments))) : 0;
      const segs = [];
      for (let i = 0; i < segments; i += 1) {
        const sx = x + 132 + i * 10;
        const sy = t.ry + 6;
        if (i < filled) {
          segs.push(
            `<rect x="${sx}" y="${sy}" width="8" height="8" fill="${t.color}"/>` +
              `<rect x="${sx}" y="${sy}" width="8" height="2" fill="#ffffff" opacity="0.28"/>`
          );
        } else {
          segs.push(`<rect x="${sx}" y="${sy}" width="8" height="8" fill="${theme.barTrack}"/>`);
        }
      }
      return `
        <text x="${x + 132}" y="${t.ry}" font-family="'VT', monospace" font-size="20" fill="${t.color}">${t.label}</text>
        <text x="${x + 372}" y="${t.ry}" text-anchor="end" font-family="'VT', monospace" font-size="19" fill="${theme.text}">${t.count}<tspan fill="${theme.textDim}">/${t.total}</tspan></text>
        ${segs.join('')}
      `;
    })
    .join('');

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
    body: `${badgeSvg}${rows}`,
  });
}

function renderDeckFooter({ data, clock, theme, config }) {
  const chipColors = ['#a855f7', '#00599c', '#ffd43b', '#61dafb', '#e2e8f0'];
  let curX = 20;
  const chips = config.tech
    .map((label, idx) => {
      const chipW = Math.max(58, label.length * 10 + 34);
      const dotColor = chipColors[idx % chipColors.length];
      const chip = `<g>
        <rect x="${curX + 3}" y="1147" width="${chipW}" height="24" fill="#000000" opacity="0.4"/>
        <rect x="${curX}" y="1144" width="${chipW}" height="24" fill="${theme.panelBg}"/>
        <rect x="${curX}" y="1144" width="${chipW}" height="2" fill="${theme.billboardBorder}"/>
        <rect x="${curX}" y="1144" width="2" height="24" fill="${theme.billboardBorder}"/>
        <rect x="${curX}" y="1166" width="${chipW}" height="2" fill="${theme.panelBorder}"/>
        <rect x="${curX + chipW - 2}" y="1144" width="2" height="24" fill="${theme.panelBorder}"/>
        <rect x="${curX + 9}" y="1153" width="6" height="6" fill="${dotColor}"/>
        <rect x="${curX + 9}" y="1153" width="2" height="2" fill="#ffffff" opacity="0.45"/>
        <text x="${curX + 22}" y="1162" font-family="'VT', monospace" font-size="20" fill="${theme.text}">${escapeXml(label)}</text>
      </g>`;
      curX += chipW + 10;
      return chip;
    })
    .join('');

  const gh = data?.github ?? null;
  const extras = [];
  if ((gh?.stars ?? 0) > 0) extras.push(`${formatNum(gh.stars)} STARS`);
  if ((gh?.followers ?? 0) > 0) extras.push(`${formatNum(gh.followers)} FOLLOWERS`);
  const prefix = extras.length > 0 ? `${extras.join(' · ')} · ` : '';
  const rightText = `${prefix}updated ${clock.label} IST · github.com/${config.username}`;

  return `<g class="deck-footer">
    ${chips}
    <text x="1180" y="1162" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.textDim}">${escapeXml(rightText)}</text>
  </g>`;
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
