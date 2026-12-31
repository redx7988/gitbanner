function renderStreetLamps(theme) {
  const lamps = [];
  const isLit = theme.name === 'night' || theme.name === 'sunset' || theme.name === 'dawn';
  for (let x = 76; x <= 1140; x += 176) {
    lamps.push(`<rect x="${x}" y="544" width="2" height="18" fill="${theme.sidewalk}"/>`);
    lamps.push(`<rect x="${x - 2}" y="544" width="6" height="2" fill="${theme.buildingEdge}"/>`);
    if (isLit) {
      lamps.push(`<rect x="${x - 2}" y="546" width="6" height="3" fill="#ffe066"/>`);
      lamps.push(
        `<polygon points="${x - 2},549 ${x + 4},549 ${x + 14},568 ${x - 12},568" fill="#ffe066" opacity="${
          theme.name === 'night' ? '0.16' : '0.09'
        }"/>`
      );
    }
  }
  return `<g class="lamps">${lamps.join('')}</g>`;
}

function renderCar({ body, roof, x, y, dir, cls, headlights, isBus = false }) {
  const parts = [];
  if (isBus) {
    // 44x16 pixel city bus
    parts.push(`<rect x="0" y="2" width="44" height="12" fill="${body}"/>`);
    parts.push(`<rect x="2" y="0" width="40" height="2" fill="${roof}"/>`);
    parts.push(`<rect x="0" y="8" width="44" height="2" fill="${roof}"/>`);
    // Bus windows
    for (const wx of [4, 12, 20, 28, 36]) {
      parts.push(`<rect x="${wx}" y="4" width="5" height="4" fill="#a8e6ff"/>`);
    }
    // Wheels
    parts.push(`<rect x="6" y="13" width="6" height="4" fill="#0b0e18"/>`);
    parts.push(`<rect x="32" y="13" width="6" height="4" fill="#0b0e18"/>`);
    parts.push(`<rect x="8" y="14" width="2" height="2" fill="#8892b0"/>`);
    parts.push(`<rect x="34" y="14" width="2" height="2" fill="#8892b0"/>`);
    if (headlights) {
      if (dir === 1) {
        parts.push(`<rect x="42" y="9" width="2" height="3" fill="#fff3a1"/>`);
        parts.push(`<rect x="0" y="9" width="2" height="3" fill="#ff3b5c"/>`);
        parts.push(`<polygon points="44,9 84,2 84,17 44,12" fill="#ffe885" opacity="0.26"/>`);
      } else {
        parts.push(`<rect x="0" y="9" width="2" height="3" fill="#fff3a1"/>`);
        parts.push(`<rect x="42" y="9" width="2" height="3" fill="#ff3b5c"/>`);
        parts.push(`<polygon points="0,9 -40,2 -40,17 0,12" fill="#ffe885" opacity="0.26"/>`);
      }
    }
  } else {
    // 28x12 pixel car / taxi
    parts.push(`<rect x="6" y="0" width="16" height="5" fill="${roof}"/>`);
    parts.push(`<rect x="8" y="1" width="5" height="4" fill="#a8e6ff"/>`);
    parts.push(`<rect x="15" y="1" width="5" height="4" fill="#a8e6ff"/>`);
    parts.push(`<rect x="0" y="5" width="28" height="6" fill="${body}"/>`);
    // Wheels
    parts.push(`<rect x="4" y="10" width="5" height="3" fill="#0b0e18"/>`);
    parts.push(`<rect x="19" y="10" width="5" height="3" fill="#0b0e18"/>`);
    parts.push(`<rect x="6" y="11" width="1" height="1" fill="#8892b0"/>`);
    parts.push(`<rect x="21" y="11" width="1" height="1" fill="#8892b0"/>`);
    if (headlights) {
      if (dir === 1) {
        parts.push(`<rect x="26" y="6" width="2" height="3" fill="#fff3a1"/>`);
        parts.push(`<rect x="0" y="6" width="2" height="3" fill="#ff3b5c"/>`);
        parts.push(`<polygon points="28,6 64,1 64,13 28,9" fill="#ffe885" opacity="0.28"/>`);
      } else {
        parts.push(`<rect x="0" y="6" width="2" height="3" fill="#fff3a1"/>`);
        parts.push(`<rect x="26" y="6" width="2" height="3" fill="#ff3b5c"/>`);
        parts.push(`<polygon points="0,6 -36,1 -36,13 0,9" fill="#ffe885" opacity="0.28"/>`);
      }
    }
  }

  return `<g transform="translate(${x},${y})"><g class="${cls}">${parts.join('')}</g></g>`;
}

export function renderStreet({ theme }) {
  const dashes = [];
  for (let x = 16; x < 1200; x += 48) {
    dashes.push(`<rect x="${x}" y="587" width="24" height="3" fill="${theme.roadLine}" opacity="0.75"/>`);
  }

  const hl = Boolean(theme.headlights);
  const cars = [
    renderCar({ body: '#f4c430', roof: '#ffe169', x: 860, y: 571, dir: -1, cls: 'car-taxi', headlights: hl }),
    renderCar({ body: '#9b5de5', roof: '#c77dff', x: 340, y: 572, dir: -1, cls: 'car-compact', headlights: hl }),
    renderCar({ body: '#38bdf8', roof: '#e0f2fe', x: 180, y: 589, dir: 1, cls: 'car-bus', headlights: hl, isBus: true }),
    renderCar({ body: '#ff4d6d', roof: '#ff8fa3', x: 640, y: 593, dir: 1, cls: 'car-sport', headlights: hl }),
  ].join('');

  return `<g class="street-layer">
    <rect x="0" y="560" width="1200" height="8" fill="${theme.sidewalk}"/>
    <rect x="0" y="568" width="1200" height="2" fill="#000000" opacity="0.35"/>
    <rect x="0" y="570" width="1200" height="38" fill="${theme.road}"/>
    ${dashes.join('')}
    <rect x="0" y="608" width="1200" height="4" fill="${theme.panelBorder}" opacity="0.65"/>
    ${renderStreetLamps(theme)}
    ${cars}
  </g>`;
}
