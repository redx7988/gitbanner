import test from 'node:test';
import assert from 'node:assert/strict';
import CONFIG from '../src/config.js';
import { getClock, PHASES } from '../src/time.js';
import { getTheme } from '../src/themes.js';
import { MOCK_DATA } from '../src/data/mock.js';
import { renderBanner } from '../src/render/index.js';

const PHASE_HOURS = { dawn: 6, day: 12, sunset: 18, night: 22 };

test('renders safe, bounded SVG for every phase with mock data', () => {
  const expectedActive = MOCK_DATA.github.calendar
    .flat()
    .filter((d) => d.count > 0).length;

  for (const phase of PHASES) {
    const clock = getClock(new Date('2026-06-15T12:00:00Z'), {
      hour: PHASE_HOURS[phase],
      phase,
    });
    const theme = getTheme(phase);
    const svg = renderBanner({ data: MOCK_DATA, clock, theme, config: CONFIG });

    assert.ok(svg.startsWith('<svg '), `${phase}: starts with <svg`);
    assert.ok(svg.endsWith('</svg>'), `${phase}: ends with </svg>`);

    // Security / Camo constraints
    assert.equal(/<script/i.test(svg), false, `${phase}: must not contain <script`);
    assert.equal(/foreignObject/i.test(svg), false, `${phase}: must not contain foreignObject`);

    // Only http reference allowed is xmlns="http://www.w3.org/2000/svg"
    const httpMatches = svg.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
    assert.deepEqual(
      httpMatches,
      ['http://www.w3.org/2000/svg'],
      `${phase}: unexpected http references: ${httpMatches.join(', ')}`
    );

    // Size budget < 300 KB
    const bytes = Buffer.byteLength(svg, 'utf-8');
    assert.ok(bytes < 300_000, `${phase}: SVG size ${bytes} >= 300000 bytes`);

    // Contains typed characters of RITIK RAJ as individual <text> nodes, and no cursor
    for (const ch of ['R', 'I', 'T', 'K', 'A', 'J']) {
      assert.ok(svg.includes(`>${ch}</text>`), `${phase}: missing typed char ${ch}`);
    }
    assert.equal(svg.includes('class="cursor"'), false, `${phase}: cursor must be removed`);
    assert.equal(svg.includes('>_<'), false, `${phase}: underscore cursor must be removed`);

    // Pure pixel-art rendering: no AI scan wave, no geometricPrecision override, no blur filter
    assert.equal(svg.includes('class="scan"'), false, `${phase}: scan wave must be absent`);
    assert.equal(svg.includes('scanGrad'), false, `${phase}: scanGrad must be absent`);
    assert.equal(svg.includes('geometricPrecision'), false, `${phase}: must remain crispEdges pixel art`);
    assert.equal(svg.includes('feGaussianBlur'), false, `${phase}: must not use smooth blur filter`);

    // Isometric 3D building count matches active calendar days, each with a click-to-inspect popup
    const bxMatches = svg.match(/class="bx w\d+ b\d+"/g) ?? [];
    assert.equal(
      bxMatches.length,
      expectedActive,
      `${phase}: expected ${expectedActive} interactive class="bx" buildings, got ${bxMatches.length}`
    );
    const popupMatches = svg.match(/class="dp p\d+"/g) ?? [];
    assert.equal(
      popupMatches.length,
      expectedActive,
      `${phase}: expected ${expectedActive} day popups, got ${popupMatches.length}`
    );
    assert.ok(svg.includes('id="dayPopFrame"'), `${phase}: missing shared popup frame def`);
    assert.ok(svg.includes('DSA-PRACTICE') || svg.includes('MoboLink'), `${phase}: missing repo details in popups`);

    // Stars and followers are absent when 0
    assert.equal(svg.includes('STARS'), false, `${phase}: STARS should be hidden when 0`);
    assert.equal(svg.includes('FOLLOWERS'), false, `${phase}: FOLLOWERS should be hidden when 0`);

    // Reduced motion rule present (minified or spaced)
    assert.ok(/prefers-reduced-motion:\s*reduce/.test(svg), `${phase}: missing reduced-motion rule`);
  }
});

test('shows stars and followers automatically once above 0', () => {
  const dataWithStars = {
    ...MOCK_DATA,
    github: { ...MOCK_DATA.github, stars: 12, followers: 5 },
  };
  const clock = getClock(new Date(), { hour: 22, phase: 'night' });
  const svg = renderBanner({
    data: dataWithStars,
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });
  assert.ok(svg.includes('12 STARS'));
  assert.ok(svg.includes('5 FOLLOWERS'));
});

test('handles null leetcode and null github gracefully with -- fallback', () => {
  const clock = getClock(new Date(), { hour: 22, phase: 'night' });
  const svgNoLc = renderBanner({
    data: { github: MOCK_DATA.github, leetcode: null },
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });
  assert.ok(svgNoLc.includes('>--</text>'));

  const svgNone = renderBanner({
    data: { github: null, leetcode: null },
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });
  assert.ok(svgNone.includes('>--</text>'));
});

test('hides placeholder LeetCode ranking >= 5,000,000 while showing real rankings', () => {
  const clock = getClock(new Date(), { hour: 22, phase: 'night' });
  const unrankedSvg = renderBanner({
    data: {
      github: MOCK_DATA.github,
      leetcode: { ...MOCK_DATA.leetcode, ranking: 5000001 },
    },
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });
  assert.equal(unrankedSvg.includes('5,000,001'), false);

  const rankedSvg = renderBanner({
    data: MOCK_DATA,
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });
  assert.ok(rankedSvg.includes('#412,890'));
});

test('stress test: 53 full weeks x 7 days (371 active buildings with full windows + popups) stays bounded', () => {
  const startMs = Date.UTC(2025, 11, 28);
  const dayMs = 24 * 60 * 60 * 1000;
  const fullCalendar = [];
  let total = 0;

  for (let w = 0; w < 53; w += 1) {
    const week = [];
    for (let d = 0; d < 7; d += 1) {
      const count = ((w * 7 + d) % 20) + 1;
      total += count;
      const iso = new Date(startMs + (w * 7 + d) * dayMs).toISOString().slice(0, 10);
      week.push({ date: iso, count, weekday: d });
    }
    fullCalendar.push(week);
  }

  const stressData = {
    ...MOCK_DATA,
    github: {
      ...MOCK_DATA.github,
      calendar: fullCalendar,
      contributionsYear: total,
      peak: { count: 20, date: fullCalendar[2][5].date },
    },
  };

  const clock = getClock(new Date(), { hour: 22, phase: 'night' });
  const svg = renderBanner({
    data: stressData,
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });

  const bxMatches = svg.match(/class="bx w\d+ b\d+"/g) ?? [];
  assert.equal(bxMatches.length, 371);

  const bytes = Buffer.byteLength(svg, 'utf-8');
  assert.ok(bytes < 750_000, `stress SVG size ${bytes} >= 750000 bytes`);
});

test('escapes untrusted repository names in popups against XML/XSS injection', () => {
  const maliciousCalendar = MOCK_DATA.github.calendar.map((wk) =>
    wk.map((d) =>
      d.count > 0
        ? { ...d, repos: [{ name: '<script>evil&co</script>', count: d.count }] }
        : d
    )
  );
  const clock = getClock(new Date(), { hour: 22, phase: 'night' });
  const svg = renderBanner({
    data: {
      ...MOCK_DATA,
      github: { ...MOCK_DATA.github, calendar: maliciousCalendar },
    },
    clock,
    theme: getTheme('night'),
    config: CONFIG,
  });

  assert.equal(/<script/i.test(svg), false, 'XSS payload must be XML-escaped');
  assert.ok(svg.includes('&lt;script&gt;evil&amp;co'));
});
