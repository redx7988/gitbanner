import { escapeXml } from './util.js';

export function renderBillboard({ theme, config }) {
  const bx = 150;
  const by = 60;
  const bw = 900;
  const bh = 188;

  // Pixel spotlight bulbs along top edge of billboard
  const bulbs = [];
  for (let x = bx + 36; x <= bx + bw - 40; x += 68) {
    bulbs.push(`<rect x="${x}" y="${by - 6}" width="6" height="6" fill="${theme.panelBorder}"/>`);
    bulbs.push(`<rect x="${x + 1}" y="${by - 4}" width="4" height="2" fill="${theme.accentAlt}"/>`);
  }

  // Per-character <text> elements for reliable typing animation in Chromium/Firefox <img>
  // PS2P is strictly fixed-width monospace (1em = 44px advance)
  const chars = Array.from(config.name);
  const charAdvance = 44;
  const startX = Math.round(600 - (chars.length * charAdvance) / 2);
  const typedChars = chars
    .map((ch, idx) => {
      if (ch === ' ') return '';
      const delay = (3.6 + idx * 0.12).toFixed(2);
      const cx = startX + idx * charAdvance;
      return `<text class="ch" x="${cx}" y="132" font-family="'PS2P', monospace" font-size="44" fill="${theme.text}" style="animation-delay:${delay}s">${escapeXml(ch)}</text>`;
    })
    .filter(Boolean)
    .join('\n    ');
  const cursorX = startX + chars.length * charAdvance;
  const cursorDelay = (3.6 + chars.length * 0.12).toFixed(2);

  // Pixel play/arrow icon (▶) drawn with crisp rects — no emoji
  const focusText = escapeXml(config.focus);
  const titleText = escapeXml(config.title);

  // Center the focus line visually: arrow at x=418, text at x=436 (or left-aligned centered group)
  // Let's estimate focus length: 31 chars in VT 26px ≈ 370px -> start at x = 600 - 195 = 405
  const arrowX = 404;
  const arrowY = 204;
  const pixelArrow =
    `<rect x="${arrowX}" y="${arrowY}" width="3" height="14" fill="${theme.accent}"/>` +
    `<rect x="${arrowX + 3}" y="${arrowY + 2}" width="3" height="10" fill="${theme.accent}"/>` +
    `<rect x="${arrowX + 6}" y="${arrowY + 4}" width="3" height="6" fill="${theme.accent}"/>` +
    `<rect x="${arrowX + 9}" y="${arrowY + 6}" width="3" height="2" fill="${theme.accent}"/>`;

  return `<g class="billboard">
    <!-- Support pixel poles -->
    <rect x="${bx + 68}" y="${by + bh}" width="10" height="44" fill="${theme.panelBorder}"/>
    <rect x="${bx + 70}" y="${by + bh}" width="4" height="44" fill="${theme.billboardBg}"/>
    <rect x="${bx + bw - 78}" y="${by + bh}" width="10" height="44" fill="${theme.panelBorder}"/>
    <rect x="${bx + bw - 76}" y="${by + bh}" width="4" height="44" fill="${theme.billboardBg}"/>
    <!-- Cross braces -->
    <rect x="${bx + 64}" y="${by + bh + 12}" width="18" height="4" fill="${theme.panelBorder}"/>
    <rect x="${bx + bw - 82}" y="${by + bh + 12}" width="18" height="4" fill="${theme.panelBorder}"/>

    ${bulbs.join('')}

    <!-- Outer shadow -->
    <rect x="${bx + 6}" y="${by + 6}" width="${bw}" height="${bh}" fill="#000000" opacity="0.38"/>

    <!-- Billboard body -->
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${theme.billboardBg}"/>
    <!-- Crisp pixel outer border -->
    <rect x="${bx}" y="${by}" width="${bw}" height="4" fill="${theme.billboardBorder}"/>
    <rect x="${bx}" y="${by + bh - 4}" width="${bw}" height="4" fill="${theme.billboardBorder}"/>
    <rect x="${bx}" y="${by}" width="4" height="${bh}" fill="${theme.billboardBorder}"/>
    <rect x="${bx + bw - 4}" y="${by}" width="4" height="${bh}" fill="${theme.billboardBorder}"/>
    <!-- Inner inset border -->
    <rect x="${bx + 8}" y="${by + 8}" width="${bw - 16}" height="2" fill="${theme.panelBorder}" opacity="0.7"/>
    <rect x="${bx + 8}" y="${by + bh - 10}" width="${bw - 16}" height="2" fill="${theme.panelBorder}" opacity="0.7"/>
    <rect x="${bx + 8}" y="${by + 8}" width="2" height="${bh - 16}" fill="${theme.panelBorder}" opacity="0.7"/>
    <rect x="${bx + bw - 10}" y="${by + 8}" width="2" height="${bh - 16}" fill="${theme.panelBorder}" opacity="0.7"/>
    <!-- Pixel corner rivets -->
    <rect x="${bx + 14}" y="${by + 14}" width="4" height="4" fill="${theme.accent}"/>
    <rect x="${bx + bw - 18}" y="${by + 14}" width="4" height="4" fill="${theme.accent}"/>
    <rect x="${bx + 14}" y="${by + bh - 18}" width="4" height="4" fill="${theme.accent}"/>
    <rect x="${bx + bw - 18}" y="${by + bh - 18}" width="4" height="4" fill="${theme.accent}"/>

    <!-- Typed Name (separate <text> per char) -->
    ${typedChars}
    <text class="cursor" x="${cursorX}" y="132" font-family="'PS2P', monospace" font-size="44" fill="${theme.accent}" style="animation-delay:${cursorDelay}s">_</text>

    <!-- Title line -->
    <text class="bb-sub" x="600" y="176" text-anchor="middle" font-family="'VT', monospace" font-size="27" fill="${theme.textDim}">${titleText}</text>

    <!-- Focus line -->
    <g class="bb-focus">
      ${pixelArrow}
      <text x="${arrowX + 20}" y="218" font-family="'VT', monospace" font-size="26" fill="${theme.accent}">${focusText}</text>
    </g>
  </g>`;
}
