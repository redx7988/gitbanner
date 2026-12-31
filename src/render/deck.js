import { escapeXml, formatNum } from './util.js';
import { renderIsoCity } from './isocity.js';

export function card(x, y, w, h, label, delay, body, headerRight = '') {
  const cx = x + 21;
  const cy = y + 22;
  return `<g class="card" style="animation-delay:${delay}s">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#0b1220" opacity="0.85"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#aiGlass)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="url(#aiStroke)" stroke-width="1.2" stroke-opacity="0.55"/>
    <rect x="${x + 18}" y="${y + 19}" width="6" height="6" fill="url(#aiStroke)" transform="rotate(45 ${cx} ${cy})"/>
    <text x="${x + 32}" y="${y + 26}" font-family="'JB', monospace" font-size="11" fill="#7dd3fc" letter-spacing="2">${escapeXml(label)}</text>
    ${headerRight}
    ${body}
  </g>`;
}

function renderGithubCard(gh, config) {
  const x = 792;
  const y = 628;
  const w = 388;
  const h = 168;

  if (!gh) {
    const empty = `<text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-family="'SG', sans-serif" font-size="28" fill="#8b9bb4">--</text>`;
    return card(x, y, w, h, 'GITHUB TELEMETRY', '5.3', empty);
  }

  // Sparkline of last 20 weekly totals inside box x+222..x+370, y+12..y+40
  const last20 = (gh.weeks ?? []).slice(-20);
  let sparkSvg = '';
  if (last20.length >= 2) {
    const maxW = Math.max(1, ...last20);
    const x0 = x + 222;
    const width = 148;
    const yBottom = y + 38;
    const height = 24;
    const pts = last20.map((val, idx) => {
      const px = x0 + (idx / (last20.length - 1)) * width;
      const py = yBottom - (val / maxW) * height;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    });
    const areaD = `M${x0.toFixed(1)},${(y + 40).toFixed(1)} L${pts.join(' L')} L${(x0 + width).toFixed(1)},${(y + 40).toFixed(1)} Z`;
    sparkSvg = `
      <path d="${areaD}" fill="url(#sparkFill)"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="url(#aiBar)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
    `;
  }

  const sinceShort = String(config.joinedYear).slice(-2);
  const currentStreak = gh.streaks?.current ?? 0;
  const longestStreak = gh.streaks?.longest ?? 0;
  const streakFill = currentStreak > 0 ? '#22d3ee' : '#e6edf7';

  const body = `
    <line x1="${x + 18}" y1="${y + 48}" x2="${x + 370}" y2="${y + 48}" stroke="#1e293b" stroke-width="1"/>
    <!-- Row 1 -->
    <text x="${x + 18}" y="${y + 86}" font-family="'SG', sans-serif" font-size="26" fill="#e6edf7">${escapeXml(formatNum(gh.contributionsYear))}</text>
    <text x="${x + 18}" y="${y + 104}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">CONTRIBUTIONS</text>

    <text x="${x + 142}" y="${y + 86}" font-family="'SG', sans-serif" font-size="26" fill="#e6edf7">${escapeXml(formatNum(gh.totalCommits))}</text>
    <text x="${x + 142}" y="${y + 104}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">COMMITS (${escapeXml(sinceShort)}+)</text>

    <text x="${x + 266}" y="${y + 86}" font-family="'SG', sans-serif" font-size="26" fill="#e6edf7">${escapeXml(formatNum(gh.repos))}</text>
    <text x="${x + 266}" y="${y + 104}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">REPOSITORIES</text>

    <!-- Row 2 -->
    <text x="${x + 18}" y="${y + 140}" font-family="'SG', sans-serif" font-size="26" fill="${streakFill}">${currentStreak}d</text>
    <text x="${x + 18}" y="${y + 158}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">CURRENT STREAK</text>

    <text x="${x + 142}" y="${y + 140}" font-family="'SG', sans-serif" font-size="26" fill="#e6edf7">${longestStreak}d</text>
    <text x="${x + 142}" y="${y + 158}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">LONGEST STREAK</text>

    <text x="${x + 266}" y="${y + 140}" font-family="'SG', sans-serif" font-size="26" fill="#e6edf7">${escapeXml(formatNum(gh.prs))}</text>
    <text x="${x + 266}" y="${y + 158}" font-family="'JB', monospace" font-size="9.5" fill="#8b9bb4" letter-spacing="1.2">PULL REQUESTS</text>
  `;

  return card(x, y, w, h, 'GITHUB TELEMETRY', '5.3', body, sparkSvg);
}

function renderLanguagesCard(gh) {
  const x = 792;
  const y = 808;
  const w = 388;
  const h = 150;
  const langs = gh?.languages ?? [];

  if (!gh || langs.length === 0) {
    const empty = `<text x="${x + w / 2}" y="${y + 92}" text-anchor="middle" font-family="'SG', sans-serif" font-size="28" fill="#8b9bb4">--</text>`;
    return card(x, y, w, h, 'LANGUAGE DISTRIBUTION', '5.6', empty);
  }

  const top = langs.slice(0, 5);
  const sumPct = Math.max(1, top.reduce((s, l) => s + Math.max(0, l.pct), 0));
  const barX = x + 18;
  const barY = y + 46;
  const barW = 352;
  let curX = barX;

  const segments = top
    .map((lang, idx) => {
      const segW =
        idx === top.length - 1
          ? Math.max(0, barX + barW - curX)
          : Math.max(2, Math.round((lang.pct / sumPct) * barW));
      const rect = `<rect x="${curX}" y="${barY}" width="${segW}" height="10" fill="${escapeXml(lang.color)}"/>`;
      curX += segW;
      return rect;
    })
    .join('');

  const colXs = [x + 18, x + 200];
  const pctXs = [x + 180, x + 370];
  const rowYs = [y + 84, y + 108, y + 132];

  const legend = top
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = colXs[col];
      const ly = rowYs[row];
      const px = pctXs[col];
      const name = lang.name.length > 12 ? `${lang.name.slice(0, 11)}…` : lang.name;
      return `
        <circle cx="${lx + 4}" cy="${ly - 5}" r="4" fill="${escapeXml(lang.color)}"/>
        <text x="${lx + 14}" y="${ly}" font-family="'SG', sans-serif" font-size="14" fill="#e6edf7">${escapeXml(name)}</text>
        <text x="${px}" y="${ly}" text-anchor="end" font-family="'JB', monospace" font-size="12" fill="#8b9bb4">${lang.pct}%</text>
      `;
    })
    .join('');

  const body = `
    <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" fill="#1e293b"/>
    <g clip-path="url(#langClip)">
      <g class="grow" style="animation-delay:6.0s">
        ${segments}
      </g>
    </g>
    ${legend}
  `;

  return card(x, y, w, h, 'LANGUAGE DISTRIBUTION', '5.6', body);
}

function renderLeetcodeCard(lc, config) {
  const x = 792;
  const y = 970;
  const w = 388;
  const h = 158;

  const hasValidRank = lc?.ranking != null && lc.ranking < 5000000;
  const handleLabel = hasValidRank
    ? `${config.leetcode} · #${formatNum(lc.ranking)}`
    : config.leetcode;
  const headerRight = `<text x="${x + 370}" y="${y + 26}" text-anchor="end" font-family="'JB', monospace" font-size="11" fill="#8b9bb4">${escapeXml(handleLabel)}</text>`;

  if (!lc) {
    const empty = `<text x="${x + w / 2}" y="${y + 98}" text-anchor="middle" font-family="'SG', sans-serif" font-size="28" fill="#8b9bb4">--</text>`;
    return card(x, y, w, h, 'LEETCODE · DSA', '5.9', empty, headerRight);
  }

  const cx = x + 72;
  const cy = y + 98;
  const r = 40;
  const C = 2 * Math.PI * r;
  const solved = lc.solved ?? 0;

  let arcs = '';
  if (solved > 0) {
    const parts = [
      { count: lc.easy ?? 0, color: '#00b8a3' },
      { count: lc.medium ?? 0, color: '#ffc01e' },
      { count: lc.hard ?? 0, color: '#ef4743' },
    ];
    const partSum = Math.max(1, parts.reduce((s, p) => s + p.count, 0));
    let startDeg = 0;
    const circles = parts
      .filter((p) => p.count > 0)
      .map((p) => {
        const frac = p.count / partSum;
        const len = frac * C;
        const rot = startDeg - 90;
        startDeg += frac * 360;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="9" stroke-linecap="butt" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" transform="rotate(${rot.toFixed(2)} ${cx} ${cy})"/>`;
      })
      .join('');
    arcs = `<g class="spin" style="animation-delay:6.2s">${circles}</g>`;
  }

  const tiers = [
    { label: 'EASY', count: lc.easy ?? 0, total: lc.easyTotal ?? 1, color: '#00b8a3', ry: y + 60 },
    { label: 'MEDIUM', count: lc.medium ?? 0, total: lc.mediumTotal ?? 1, color: '#ffc01e', ry: y + 94 },
    { label: 'HARD', count: lc.hard ?? 0, total: lc.hardTotal ?? 1, color: '#ef4743', ry: y + 128 },
  ];

  const rows = tiers
    .map((t) => {
      const fillW =
        t.count > 0
          ? Math.max(3, Math.min(230, Math.round(230 * (t.count / Math.max(1, t.total)))))
          : 0;
      return `
        <text x="${x + 140}" y="${t.ry}" font-family="'JB', monospace" font-size="11" fill="${t.color}" letter-spacing="1">${t.label}</text>
        <text x="${x + 370}" y="${t.ry}" text-anchor="end" font-family="'SG', sans-serif" font-size="13" fill="#e6edf7">${t.count}<tspan fill="#8b9bb4">/${t.total}</tspan></text>
        <rect x="${x + 140}" y="${t.ry + 9}" width="230" height="5" rx="2.5" fill="#1e293b"/>
        ${fillW > 0 ? `<rect x="${x + 140}" y="${t.ry + 9}" width="${fillW}" height="5" rx="2.5" fill="${t.color}"/>` : ''}
      `;
    })
    .join('');

  const body = `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1e293b" stroke-width="9"/>
    ${arcs}
    <text x="${cx}" y="${y + 102}" text-anchor="middle" font-family="'SG', sans-serif" font-size="24" fill="#e6edf7">${escapeXml(formatNum(solved))}</text>
    <text x="${cx}" y="${y + 118}" text-anchor="middle" font-family="'JB', monospace" font-size="9" fill="#8b9bb4" letter-spacing="1.5">SOLVED</text>
    ${rows}
  `;

  return card(x, y, w, h, 'LEETCODE · DSA', '5.9', body, headerRight);
}

function renderDeckFooter({ data, clock, config }) {
  const chipColors = ['#a855f7', '#00599c', '#ffd43b', '#61dafb', '#e2e8f0'];
  let curX = 20;
  const chips = config.tech
    .map((label, idx) => {
      const chipW = Math.round(label.length * 7.8 + 34);
      const dotColor = chipColors[idx % chipColors.length];
      const chip = `<g>
        <rect x="${curX}" y="1144" width="${chipW}" height="24" rx="12" fill="#0b1220" stroke="url(#aiStroke)" stroke-opacity="0.5" stroke-width="1"/>
        <circle cx="${curX + 14}" cy="1156" r="3.5" fill="${dotColor}"/>
        <text x="${curX + 24}" y="1161" font-family="'JB', monospace" font-size="12" fill="#e6edf7">${escapeXml(label)}</text>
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
    <text x="1180" y="1161" text-anchor="end" font-family="'JB', monospace" font-size="12" fill="#8b9bb4">${escapeXml(rightText)}</text>
  </g>`;
}

export function renderDeck({ data, clock, theme, config }) {
  return `<g class="ai-deck" shape-rendering="geometricPrecision">
    <rect x="0" y="612" width="1200" height="568" fill="${theme.groundBg}"/>
    ${renderIsoCity({ data, x: 20, y: 628, w: 756, h: 500 })}
    ${renderGithubCard(data?.github ?? null, config)}
    ${renderLanguagesCard(data?.github ?? null)}
    ${renderLeetcodeCard(data?.leetcode ?? null, config)}
    ${renderDeckFooter({ data, clock, config })}
  </g>`;
}
