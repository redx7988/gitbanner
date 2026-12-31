import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateLanguages } from '../src/data/github.js';

test('aggregates languages across repos, returns top 5 sorted with percentages and null color fallback', () => {
  const repos = [
    {
      languages: {
        edges: [
          { size: 500, node: { name: 'C++', color: '#f34b7d' } },
          { size: 200, node: { name: 'Python', color: '#3572A5' } },
          { size: 100, node: { name: 'MysteryLang', color: null } },
        ],
      },
    },
    {
      languages: {
        edges: [
          { size: 300, node: { name: 'TypeScript', color: '#3178c6' } },
          { size: 250, node: { name: 'Rust', color: '#dea584' } },
          { size: 150, node: { name: 'C++', color: '#f34b7d' } },
          { size: 50, node: { name: 'Shell', color: '#89e051' } },
        ],
      },
    },
  ];
  // Totals: C++ 650, TS 300, Rust 250, Python 200, MysteryLang 100, Shell 50 (grandTotal = 1550)
  const langs = aggregateLanguages(repos);
  assert.equal(langs.length, 5);
  assert.deepEqual(
    langs.map((l) => l.name),
    ['C++', 'TypeScript', 'Rust', 'Python', 'MysteryLang']
  );
  assert.equal(langs[0].pct, Math.round((650 / 1550) * 100));
  assert.equal(langs[1].pct, Math.round((300 / 1550) * 100));
  assert.equal(langs[4].color, '#888');
});

test('handles empty repos safely', () => {
  assert.deepEqual(aggregateLanguages([]), []);
  assert.deepEqual(aggregateLanguages(null), []);
});
