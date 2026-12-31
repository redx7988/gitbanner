import { escapeXml, formatNum } from './util.js';

function panelFrame(x, y, w, h, title, theme, iconSvg, delaySec, extraHeader = '') {
  return `<g class="panel" style="animation-delay:${delaySec}s">
    <rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" fill="#000000" opacity="0.35"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${theme.panelBg}"/>
    <rect x="${x}" y="${y}" width="${w}" height="30" fill="${theme.panelHeaderBg}"/>
    <!-- Crisp 2px pixel borders -->
    <rect x="${x}" y="${y}" width="${w}" height="2" fill="${theme.panelBorder}"/>
    <rect x="${x}" y="${y + h - 2}" width="${w}" height="2" fill="${theme.panelBorder}"/>
    <rect x="${x}" y="${y}" width="2" height="${h}" fill="${theme.panelBorder}"/>
    <rect x="${x + w - 2}" y="${y}" width="2" height="${h}" fill="${theme.panelBorder}"/>
    <rect x="${x}" y="${y + 30}" width="${w}" height="2" fill="${theme.panelBorder}"/>
    ${iconSvg}
    <text x="${x + 30}" y="${y + 21}" font-family="'PS2P', monospace" font-size="13" fill="${theme.accent}">${escapeXml(title)}</text>
    ${extraHeader}`;
}

function renderPixelFlame(x, y) {
  return (
    `<rect x="${x + 4}" y="${y}" width="4" height="4" fill="#ff5722"/>` +
    `<rect x="${x + 2}" y="${y + 4}" width="8" height="4" fill="#ff7b00"/>` +
    `<rect x="${x}" y="${y + 8}" width="12" height="4" fill="#ff9500"/>` +
    `<rect x="${x + 2}" y="${y + 12}" width="8" height="4" fill="#ff7b00"/>` +
    `<rect x="${x + 4}" y="${y + 8}" width="4" height="6" fill="#ffe066"/>`
  );
}

function renderSegmentedBar(x, y, segments, filled, color, trackColor) {
  const parts = [];
  for (let i = 0; i < segments; i += 1) {
    const sx = x + i * 10;
    const fill = i < filled ? color : trackColor;
    parts.push(`<rect x="${sx}" y="${y}" width="8" height="10" fill="${fill}"/>`);
  }
  return parts.join('');
}

function renderGithubPanel(gh, theme, config) {
  const x = 20;
  const y = 626;
  const w = 374;
  const h = 158;

  // Pixel terminal/chart icon in header
  const icon =
    `<rect x="${x + 12}" y="${y + 18}" width="3" height="6" fill="${theme.accentAlt}"/>` +
    `<rect x="${x + 16}" y="${y + 14}" width="3" height="10" fill="${theme.accent}"/>` +
    `<rect x="${x + 20}" y="${y + 10}" width="3" height="14" fill="${theme.accentAlt}"/>`;

  let body = '';
  if (!gh) {
    body = `<text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-family="'PS2P', monospace" font-size="22" fill="${theme.textDim}">--</text>`;
  } else {
    const contribYr = formatNum(gh.contributionsYear);
    const totalCommits = formatNum(gh.totalCommits);
    const curStreak = gh.streaks?.current ?? 0;
    const longStreak = gh.streaks?.longest ?? 0;
    const repos = formatNum(gh.repos);
    const prs = formatNum(gh.prs);
    const sinceShort = String(config.joinedYear).slice(-2);

    const extras = [];
    if ((gh.stars ?? 0) > 0) extras.push(`STARS ${formatNum(gh.stars)}`);
    if ((gh.followers ?? 0) > 0) extras.push(`FOLLOWERS ${formatNum(gh.followers)}`);

    const row3Y = extras.length > 0 ? y + 132 : y + 142;

    body = `
      <!-- Row 1: Hero stats -->
      <text x="${x + 16}" y="${y + 62}" font-family="'PS2P', monospace" font-size="18" fill="${theme.text}">${escapeXml(contribYr)}</text>
      <text x="${x + 16}" y="${y + 82}" font-family="'VT', monospace" font-size="19" fill="${theme.textDim}">CONTRIBS (YR)</text>

      <rect x="${x + 186}" y="${y + 42}" width="2" height="44" fill="${theme.panelBorder}" opacity="0.55"/>

      <text x="${x + 202}" y="${y + 62}" font-family="'PS2P', monospace" font-size="18" fill="${theme.accentAlt}">${escapeXml(totalCommits)}</text>
      <text x="${x + 202}" y="${y + 82}" font-family="'VT', monospace" font-size="19" fill="${theme.textDim}">COMMITS ('${escapeXml(sinceShort)}+)</text>

      <rect x="${x + 14}" y="${y + 92}" width="${w - 28}" height="2" fill="${theme.panelBorder}" opacity="0.4"/>

      <!-- Row 2: Streaks -->
      ${renderPixelFlame(x + 16, y + 100)}
      <text x="${x + 34}" y="${y + 116}" font-family="'VT', monospace" font-size="22" fill="${theme.text}">STREAK: <tspan fill="${theme.accentAlt}">${curStreak}d</tspan></text>
      <text x="${x + 202}" y="${y + 116}" font-family="'VT', monospace" font-size="22" fill="${theme.text}">BEST: <tspan fill="${theme.accent}">${longStreak}d</tspan></text>

      <!-- Row 3: Repos & PRs -->
      <text x="${x + 16}" y="${row3Y}" font-family="'VT', monospace" font-size="22" fill="${theme.text}">REPOS: <tspan fill="${theme.accent}">${escapeXml(repos)}</tspan></text>
      <text x="${x + 202}" y="${row3Y}" font-family="'VT', monospace" font-size="22" fill="${theme.text}">PRS: <tspan fill="${theme.accent}">${escapeXml(prs)}</tspan></text>
      ${
        extras.length > 0
          ? `<text x="${x + 16}" y="${y + 151}" font-family="'VT', monospace" font-size="18" fill="${theme.accentAlt}">${escapeXml(extras.join(' · '))}</text>`
          : ''
      }
    `;
  }

  return `${panelFrame(x, y, w, h, 'GITHUB STATS', theme, icon, '5.4')}${body}</g>`;
}

function renderLanguagesPanel(gh, theme) {
  const x = 413;
  const y = 626;
  const w = 374;
  const h = 158;

  // Pixel code brackets icon
  const icon =
    `<rect x="${x + 12}" y="${y + 12}" width="3" height="10" fill="${theme.accent}"/>` +
    `<rect x="${x + 15}" y="${y + 10}" width="3" height="3" fill="${theme.accent}"/>` +
    `<rect x="${x + 15}" y="${y + 21}" width="3" height="3" fill="${theme.accent}"/>` +
    `<rect x="${x + 21}" y="${y + 12}" width="3" height="10" fill="${theme.accentAlt}"/>`;

  const langs = gh?.languages ?? [];
  let body = '';

  if (!gh || langs.length === 0) {
    body = `<text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-family="'PS2P', monospace" font-size="22" fill="${theme.textDim}">--</text>`;
  } else {
    const rows = langs.slice(0, 5).map((lang, idx) => {
      const ry = y + 54 + idx * 23;
      const shortName = lang.name.length > 10 ? `${lang.name.slice(0, 9)}.` : lang.name;
      const segments = 18;
      const filled = lang.pct > 0 ? Math.max(1, Math.min(segments, Math.round((lang.pct / 100) * segments))) : 0;
      return `
        <rect x="${x + 14}" y="${ry - 9}" width="6" height="6" fill="${escapeXml(lang.color)}"/>
        <text x="${x + 26}" y="${ry}" font-family="'VT', monospace" font-size="21" fill="${theme.text}">${escapeXml(shortName)}</text>
        ${renderSegmentedBar(x + 128, ry - 11, segments, filled, escapeXml(lang.color), theme.barTrack)}
        <text x="${x + w - 14}" y="${ry}" text-anchor="end" font-family="'VT', monospace" font-size="21" fill="${theme.textDim}">${lang.pct}%</text>
      `;
    });
    body = rows.join('');
  }

  return `${panelFrame(x, y, w, h, 'TOP LANGUAGES', theme, icon, '5.8')}${body}</g>`;
}

function renderLeetcodePanel(lc, theme, config) {
  const x = 806;
  const y = 626;
  const w = 374;
  const h = 158;

  // Pixel trophy/code icon
  const icon =
    `<rect x="${x + 12}" y="${y + 10}" width="10" height="8" fill="#ffc01e"/>` +
    `<rect x="${x + 15}" y="${y + 18}" width="4" height="3" fill="#ffc01e"/>` +
    `<rect x="${x + 13}" y="${y + 21}" width="8" height="2" fill="#ffc01e"/>`;

  const handleTag = `<text x="${x + w - 12}" y="${y + 21}" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.textDim}">${escapeXml(config.leetcode)}</text>`;

  let body = '';
  if (!lc) {
    body = `<text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-family="'PS2P', monospace" font-size="22" fill="${theme.textDim}">--</text>`;
  } else {
    const solvedStr = formatNum(lc.solved);
    const totalStr = formatNum(lc.totalQuestions);
    const rankStr =
      lc.ranking != null && lc.ranking < 5000000 ? `#${formatNum(lc.ranking)}` : '';

    const tiers = [
      { label: 'EASY', count: lc.easy ?? 0, total: lc.easyTotal ?? 1, color: '#00b8a3', ry: y + 104 },
      { label: 'MED', count: lc.medium ?? 0, total: lc.mediumTotal ?? 1, color: '#ffc01e', ry: y + 127 },
      { label: 'HARD', count: lc.hard ?? 0, total: lc.hardTotal ?? 1, color: '#ef4743', ry: y + 150 },
    ];

    const tierRows = tiers
      .map((t) => {
        const segments = 16;
        const ratio = t.count / Math.max(1, t.total);
        const filled = t.count > 0 ? Math.max(1, Math.min(segments, Math.round(ratio * segments))) : 0;
        return `
          <text x="${x + 16}" y="${t.ry}" font-family="'VT', monospace" font-size="21" fill="${t.color}">${t.label}</text>
          ${renderSegmentedBar(x + 70, t.ry - 11, segments, filled, t.color, theme.barTrack)}
          <text x="${x + w - 14}" y="${t.ry}" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.text}">${t.count}<tspan fill="${theme.textDim}">/${t.total}</tspan></text>
        `;
      })
      .join('');

    body = `
      <text x="${x + 16}" y="${y + 66}" font-family="'PS2P', monospace" font-size="20" fill="${theme.text}">${escapeXml(solvedStr)}</text>
      <text x="${x + 16 + Math.max(1, solvedStr.length) * 20 + 8}" y="${y + 66}" font-family="'VT', monospace" font-size="22" fill="${theme.textDim}">/ ${escapeXml(totalStr)} solved</text>
      ${
        rankStr
          ? `<text x="${x + w - 14}" y="${y + 66}" text-anchor="end" font-family="'VT', monospace" font-size="21" fill="${theme.accentAlt}">${escapeXml(rankStr)}</text>`
          : ''
      }
      <rect x="${x + 14}" y="${y + 78}" width="${w - 28}" height="2" fill="${theme.panelBorder}" opacity="0.4"/>
      ${tierRows}
    `;
  }

  return `${panelFrame(x, y, w, h, 'LEETCODE', theme, icon, '6.2', handleTag)}${body}</g>`;
}

export function renderFooter({ clock, theme, config }) {
  const chipColors = ['#a855f7', '#00599c', '#ffd43b', '#61dafb', '#e2e8f0'];
  let curX = 20;
  const chips = config.tech
    .map((label, idx) => {
      const chipW = Math.max(54, label.length * 10 + 30);
      const dotColor = chipColors[idx % chipColors.length];
      const chip = `<g>
        <rect x="${curX}" y="793" width="${chipW}" height="20" fill="${theme.panelBg}"/>
        <rect x="${curX}" y="793" width="${chipW}" height="2" fill="${theme.panelBorder}"/>
        <rect x="${curX}" y="811" width="${chipW}" height="2" fill="${theme.panelBorder}"/>
        <rect x="${curX}" y="793" width="2" height="20" fill="${theme.panelBorder}"/>
        <rect x="${curX + chipW - 2}" y="793" width="2" height="20" fill="${theme.panelBorder}"/>
        <rect x="${curX + 8}" y="800" width="6" height="6" fill="${dotColor}"/>
        <text x="${curX + 20}" y="809" font-family="'VT', monospace" font-size="19" fill="${theme.text}">${escapeXml(label)}</text>
      </g>`;
      curX += chipW + 10;
      return chip;
    })
    .join('');

  const rightText = `updated ${escapeXml(clock.label)} IST · github.com/${escapeXml(config.username)}`;

  return `<g class="footer-layer">
    ${chips}
    <text x="1180" y="809" text-anchor="end" font-family="'VT', monospace" font-size="20" fill="${theme.textDim}">${rightText}</text>
  </g>`;
}

export function renderPanels({ data, clock, theme, config }) {
  return `<g class="dashboard-layer">
    <rect x="0" y="612" width="1200" height="208" fill="${theme.groundBg}"/>
    ${renderGithubPanel(data?.github ?? null, theme, config)}
    ${renderLanguagesPanel(data?.github ?? null, theme)}
    ${renderLeetcodePanel(data?.leetcode ?? null, theme, config)}
    ${renderFooter({ clock, theme, config })}
  </g>`;
}
