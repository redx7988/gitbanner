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
  <linearGradient id="aiStroke" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="50%" stop-color="#8b5cf6"/>
    <stop offset="100%" stop-color="#e879f9"/>
  </linearGradient>
  <linearGradient id="aiGlass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.07"/>
    <stop offset="100%" stop-color="#ffffff" stop-opacity="0.01"/>
  </linearGradient>
  <linearGradient id="aiBar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="100%" stop-color="#8b5cf6"/>
  </linearGradient>
  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.35"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity="0"/>
    <stop offset="50%" stop-color="#22d3ee" stop-opacity="0.10"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="bannerClip">
    <rect x="0" y="0" width="1200" height="1180" rx="12" ry="12"/>
  </clipPath>
  <clipPath id="cityClip">
    <rect x="20" y="628" width="756" height="500" rx="14"/>
  </clipPath>
  <clipPath id="langClip">
    <rect x="810" y="854" width="352" height="10" rx="5"/>
  </clipPath>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="2.5" result="blur"/>
    <feMerge>
      <feMergeNode in="blur"/>
      <feMergeNode in="SourceGraphic"/>
    </feMerge>
  </filter>
  <style><![CDATA[
${FONT_CSS}
${renderStyles()}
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
