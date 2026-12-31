import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendar, findPeakDay, buildDailyRepos } from '../src/data/github.js';

test('buildCalendar keeps last 53 weeks and preserves weekday indices', () => {
  const rawWeeks = [];
  for (let i = 0; i < 55; i += 1) {
    const isLast = i === 54;
    const days = [];
    const countDays = isLast ? 5 : 7;
    for (let d = 0; d < countDays; d += 1) {
      days.push({
        date: `2026-01-${String(((i * 7 + d) % 28) + 1).padStart(2, '0')}`,
        contributionCount: i === 54 && d === 2 ? 7 : 0,
        weekday: d,
      });
    }
    rawWeeks.push({ contributionDays: days });
  }

  const cal = buildCalendar(rawWeeks);
  assert.equal(cal.length, 53);
  assert.equal(cal[0].length, 7);
  assert.equal(cal[52].length, 5);
  assert.deepEqual(
    cal[52].map((d) => d.weekday),
    [0, 1, 2, 3, 4]
  );
  assert.equal(cal[52][2].count, 7);
});

test('findPeakDay returns max-count day, latest on ties, and null when all zero', () => {
  const allZero = [
    [
      { date: '2026-01-01', count: 0, weekday: 4 },
      { date: '2026-01-02', count: 0, weekday: 5 },
    ],
  ];
  assert.equal(findPeakDay(allZero), null);

  const tied = [
    [
      { date: '2026-03-10', count: 5, weekday: 2 },
      { date: '2026-03-11', count: 11, weekday: 3 },
    ],
    [
      { date: '2026-08-12', count: 11, weekday: 3 },
      { date: '2026-08-13', count: 4, weekday: 4 },
    ],
  ];
  assert.deepEqual(findPeakDay(tied), { count: 11, date: '2026-08-12' });
});

test('buildDailyRepos aggregates commits, PRs, repo creations in IST and masks private repos', () => {
  const collection = {
    commitContributionsByRepository: [
      {
        repository: { name: 'MoboLink', isPrivate: false },
        contributions: {
          nodes: [{ occurredAt: '2026-12-24T08:00:00Z', commitCount: 6 }],
        },
      },
      {
        repository: { name: 'secret-stealth-app', isPrivate: true },
        contributions: {
          nodes: [{ occurredAt: '2026-12-24T08:00:00Z', commitCount: 3 }],
        },
      },
    ],
    pullRequestContributionsByRepository: [
      {
        repository: { name: 'RExchange', isPrivate: false },
        // 18:32 UTC on Aug 31 is 00:02 IST on Sep 1
        contributions: { nodes: [{ occurredAt: '2026-08-31T18:32:06Z' }] },
      },
    ],
    issueContributionsByRepository: [],
    repositoryContributions: {
      nodes: [
        {
          occurredAt: '2026-12-24T13:47:18Z',
          repository: { name: 'MoboLink', isPrivate: false },
        },
      ],
    },
  };

  const daily = buildDailyRepos(collection);
  assert.deepEqual(daily['2026-12-24'], [
    { name: 'MoboLink', count: 7 },
    { name: 'Private Repo', count: 3 },
  ]);
  assert.deepEqual(daily['2026-09-01'], [{ name: 'RExchange', count: 1 }]);
  assert.equal(JSON.stringify(daily).includes('secret-stealth-app'), false);
});
