import { FONT_CSS } from './fonts.js';
import { renderStyles } from './styles.js';
import { renderSky } from './sky.js';
import { renderFarSkyline, renderCity } from './city.js';
import { renderStreet } from './street.js';
import { renderBillboard } from './billboard.js';
import { renderDeck } from './deck.js';
import { renderSkyEffects, renderNightEffects } from './effects.js';
import { escapeXml } from './util.js';

export function renderBanner({ data, clock, theme, config }) {
  const title = `${escapeXml(config.name)} — Pixel City (${escapeXml(clock.phase)})`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1180" viewBox="0 0 1200 1180" shape-rendering="crispEdges" role="img" aria-label="${title}">
<title>${title}</title>
<defs>
  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${theme.skyTop}"/>
    <stop offset="55%" stop-color="${theme.skyMid}"/>
    <stop offset="100%" stop-color="${theme.skyBottom}"/>
  </linearGradient>
  <clipPath id="bannerClip">
    <rect x="0" y="0" width="1200" height="1180" rx="12" ry="12"/>
  </clipPath>
  <style><![CDATA[
${FONT_CSS}
${renderStyles(theme)}
  ]]></style>
</defs>
<g clip-path="url(#bannerClip)">
<rect x="0" y="0" width="1200" height="1180" fill="${theme.groundBg}"/>
${renderSky({ clock, theme, config })}
${renderSkyEffects({ theme })}
${renderFarSkyline({ theme })}
${renderCity({ data, theme })}
${renderStreet({ theme })}
${renderBillboard({ theme, config })}
${renderDeck({ data, clock, theme, config })}
${renderNightEffects({ theme })}
</g>
</svg>`;
}

export function renderFallbackBanner(config) {
  const name = escapeXml(config?.name || 'RITIK RAJ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="320" viewBox="0 0 1200 320" shape-rendering="crispEdges" role="img" aria-label="${name}">
<title>${name} — Pixel City</title>
<rect width="1200" height="320" rx="12" fill="#0b1026"/>
<rect x="16" y="16" width="1168" height="288" fill="#12193b" stroke="#5ce1e6" stroke-width="4"/>
<text x="600" y="148" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="44" fill="#eef4ff">${name}</text>
<text x="600" y="206" text-anchor="middle" font-family="monospace" font-size="24" fill="#5ce1e6">pixel city under construction — refreshing soon</text>
</svg>`;
}
