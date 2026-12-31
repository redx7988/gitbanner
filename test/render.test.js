import test from 'node:test';
import assert from 'node:assert/strict';
import CONFIG from '../src/config.js';
import { getClock, PHASES } from '../src/time.js';
import { getTheme } from '../src/themes.js';
import { MOCK_DATA } from '../src/data/mock.js';
import { renderBanner } from '../src/render/index.js';

const PHASE_HOURS = { dawn: 6, day: 12, sunset: 18, night: 22 };

test('renders safe, bounded SVG for every phase with mock data', () => {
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

    // Size budget < 250 KB
    const bytes = Buffer.byteLength(svg, 'utf-8');
    assert.ok(bytes < 250_000, `${phase}: SVG size ${bytes} >= 250000 bytes`);

    // Contains typed characters of RITIK RAJ as individual <text> nodes
    for (const ch of ['R', 'I', 'T', 'K', 'A', 'J']) {
      assert.ok(svg.includes(`>${ch}</text>`), `${phase}: missing typed char ${ch}`);
    }

    // Stars and followers are absent when 0
    assert.equal(svg.includes('STARS'), false, `${phase}: STARS should be hidden when 0`);
    assert.equal(svg.includes('FOLLOWERS'), false, `${phase}: FOLLOWERS should be hidden when 0`);

    // Reduced motion rule present
    assert.ok(svg.includes('prefers-reduced-motion: reduce'), `${phase}: missing reduced-motion rule`);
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
  assert.ok(svg.includes('STARS 12'));
  assert.ok(svg.includes('FOLLOWERS 5'));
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
