import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendar, findPeakDay } from '../src/data/github.js';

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
