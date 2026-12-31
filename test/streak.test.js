import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStreaks } from '../src/data/github.js';

test('current streak counts yesterday run when today has 0 contributions', () => {
  const days = [
    { date: '2026-12-26', count: 0 },
    { date: '2026-12-27', count: 2 },
    { date: '2026-12-28', count: 1 },
    { date: '2026-12-29', count: 5 },
    { date: '2026-12-30', count: 3 },
    { date: '2026-12-31', count: 0 },
  ];
  const res = computeStreaks(days, '2026-12-31');
  assert.deepEqual(res, { current: 4, longest: 4 });
});

test('current streak includes today when today > 0 and tracks longest separately', () => {
  const days = [
    { date: '2026-12-20', count: 1 },
    { date: '2026-12-21', count: 1 },
    { date: '2026-12-22', count: 1 },
    { date: '2026-12-23', count: 1 },
    { date: '2026-12-24', count: 1 },
    { date: '2026-12-25', count: 0 },
    { date: '2026-12-26', count: 0 },
    { date: '2026-12-27', count: 2 },
    { date: '2026-12-28', count: 4 },
  ];
  const res = computeStreaks(days, '2026-12-28');
  assert.deepEqual(res, { current: 2, longest: 5 });
});

test('all zeros returns 0 for current and longest', () => {
  const days = [
    { date: '2026-12-29', count: 0 },
    { date: '2026-12-30', count: 0 },
    { date: '2026-12-31', count: 0 },
  ];
  assert.deepEqual(computeStreaks(days, '2026-12-31'), { current: 0, longest: 0 });
  assert.deepEqual(computeStreaks([], '2026-12-31'), { current: 0, longest: 0 });
});

test('broken streak yesterday and today returns current 0', () => {
  const days = [
    { date: '2026-12-28', count: 3 },
    { date: '2026-12-29', count: 2 },
    { date: '2026-12-30', count: 0 },
    { date: '2026-12-31', count: 0 },
  ];
  assert.deepEqual(computeStreaks(days, '2026-12-31'), { current: 0, longest: 2 });
});
