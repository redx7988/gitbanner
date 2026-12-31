function renderBirds(theme) {
  if (!theme.birds) return '';
  const color = theme.name === 'day' ? '#24344d' : '#1b1129';
  const birds = [
    { x: 120, y: 112, cls: 'bird1', fDelay: '0s' },
    { x: 156, y: 98, cls: 'bird2', fDelay: '0.25s' },
    { x: 1020, y: 170, cls: 'bird3', fDelay: '0.12s' },
  ];

  return `<g class="birds-layer">${birds
    .map(
      (b) => `<g transform="translate(${b.x},${b.y})"><g class="${b.cls}">
        <g class="wing-up" style="animation-delay:${b.fDelay}">
          <rect x="0" y="0" width="4" height="3" fill="${color}"/>
          <rect x="4" y="3" width="4" height="3" fill="${color}"/>
          <rect x="8" y="3" width="4" height="3" fill="${color}"/>
          <rect x="12" y="0" width="4" height="3" fill="${color}"/>
        </g>
        <g class="wing-down" style="animation-delay:${b.fDelay}">
          <rect x="0" y="5" width="4" height="3" fill="${color}"/>
          <rect x="4" y="2" width="8" height="3" fill="${color}"/>
          <rect x="12" y="5" width="4" height="3" fill="${color}"/>
        </g>
      </g></g>`
    )
    .join('')}</g>`;
}

function renderPlane(theme) {
  if (!theme.plane) return '';
  const body = theme.name === 'night' ? '#8e9ec7' : '#ffffff';
  const wing = theme.name === 'night' ? '#5e6d94' : '#cbd5e1';
  const blinkLights = theme.name === 'night' || theme.name === 'sunset';

  return `<g transform="translate(960,46)"><g class="plane">
    <!-- Fuselage -->
    <rect x="4" y="4" width="24" height="4" fill="${body}"/>
    <rect x="28" y="6" width="4" height="2" fill="${body}"/>
    <!-- Tail fin -->
    <rect x="2" y="0" width="4" height="4" fill="${wing}"/>
    <rect x="0" y="2" width="4" height="4" fill="${wing}"/>
    <!-- Wings -->
    <rect x="12" y="0" width="6" height="4" fill="${wing}"/>
    <rect x="12" y="8" width="6" height="4" fill="${wing}"/>
    ${
      blinkLights
        ? `<rect x="16" y="0" width="2" height="2" fill="#ff3b5c" class="beacon"/>` +
          `<rect x="16" y="10" width="2" height="2" fill="#4ade80" class="beacon"/>`
        : ''
    }
  </g></g>`;
}

function renderShootingStar(theme) {
  if (!theme.shootingStar) return '';
  return `<g transform="translate(40,260)"><g class="shooting-star">
    <rect x="0" y="0" width="3" height="3" fill="#ffffff" opacity="0.25"/>
    <rect x="4" y="2" width="4" height="3" fill="#9bf6ff" opacity="0.5"/>
    <rect x="9" y="4" width="5" height="3" fill="#9bf6ff" opacity="0.8"/>
    <rect x="15" y="6" width="5" height="4" fill="#ffffff"/>
  </g></g>`;
}

function renderFireworks(theme) {
  if (!theme.fireworks) return '';
  const bursts = [
    { cx: 88, cy: 176, delay: '7.5s', colors: ['#ff5c8a', '#ffd166', '#5ce1e6'] },
    { cx: 1112, cy: 158, delay: '14.5s', colors: ['#c77dff', '#5ce1e6', '#ffd166'] },
  ];

  return `<g class="fireworks-layer">${bursts
    .map((b) => {
      const particles = [];
      for (let i = 0; i < 12; i += 1) {
        const col = b.colors[i % b.colors.length];
        particles.push(
          `<rect class="fw fw${i}" x="0" y="0" width="4" height="4" fill="${col}" style="animation-delay:${b.delay}"/>`
        );
      }
      return `<g transform="translate(${b.cx},${b.cy})">${particles.join('')}</g>`;
    })
    .join('')}</g>`;
}

export function renderSkyEffects({ theme }) {
  return `<g class="sky-effects-layer">
    ${renderBirds(theme)}
    ${renderPlane(theme)}
  </g>`;
}

export function renderNightEffects({ theme }) {
  return `<g class="night-effects-layer">
    ${renderShootingStar(theme)}
    ${renderFireworks(theme)}
  </g>`;
}

export function renderEffects({ theme }) {
  return `${renderSkyEffects({ theme })}${renderNightEffects({ theme })}`;
}
