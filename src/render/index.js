import { FONT_CSS } from './fonts.js';
import { renderStyles } from './styles.js';
import { renderSky } from './sky.js';
import { renderFarSkyline, renderCity } from './city.js';
import { renderStreet } from './street.js';
import { renderBillboard } from './billboard.js';
import { renderDeck } from './deck.js';
import { renderSkyEffects, renderNightEffects } from './effects.js';
import { escapeXml } from './util.js';

function renderPopupFrameDef(theme) {
  return `<path id="pRet" class="psel" d="M-5,-3h10v6h-10zM-3,-1h6v2h-6z" fill-rule="evenodd"/>
  <g id="dayPopFrame">
    <rect x="5" y="5" width="264" height="94" fill="#000" opacity="0.58"/>
    <rect width="264" height="94" fill="${theme.billboardBg}"/>
    <rect width="264" height="24" fill="${theme.panelHeaderBg}"/>
    <rect y="24" width="264" height="2" fill="${theme.panelBorder}"/>
    <path d="M0,0h264v2h-262v92h-2zM10,35h4v4h-4z" fill="${theme.accent}"/>
    <path d="M0,92h262v-90h2v92h-264z" fill="${theme.panelBorder}"/>
    <path d="M5,5h2v2h-2zM257,5h2v2h-2zM5,87h2v2h-2zM257,87h2v2h-2z" fill="${theme.accentAlt}"/>
    <rect x="243" y="5" width="14" height="14" fill="${theme.panelBg}"/>
    <path d="M243,5h14v1h-13v13h-1zM243,18h13v-12h1v13h-14z" fill="${theme.panelBorder}"/>
    <path d="M247,9h2v2h-2zM251,9h2v2h-2zM249,11h2v2h-2zM247,13h2v2h-2zM251,13h2v2h-2z" fill="${theme.textDim}"/>
  </g>`;
}

export function renderBanner({ data, clock, theme, config }) {
  const title = `${escapeXml(config.name)} — Pixel City (${escapeXml(clock.phase)})`;
  const activeCount = Array.isArray(data?.github?.calendar)
    ? data.github.calendar.reduce(
        (sum, wk) => sum + (wk ?? []).filter((d) => (d?.count ?? 0) > 0).length,
        0
      )
    : 0;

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
  ${renderPopupFrameDef(theme)}
  <style><![CDATA[
${FONT_CSS}
${renderStyles(theme, activeCount)}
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
