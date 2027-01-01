import test from 'node:test';
import assert from 'node:assert/strict';
import { getClock, phaseForHour } from '../src/time.js';

function istDate(hour, minute) {
  // IST is UTC+05:30 -> construct an ISO string with +05:30 offset
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return new Date(`2026-06-15T${hh}:${mm}:00+05:30`);
}

test('IST phase boundaries match specification', () => {
  const cases = [
    [0, 0, 'night'],
    [4, 59, 'night'],
    [5, 0, 'dawn'],
    [6, 59, 'dawn'],
    [7, 0, 'day'],
    [16, 59, 'day'],
    [17, 0, 'sunset'],
    [18, 59, 'sunset'],
    [19, 0, 'night'],
    [23, 59, 'night'],
  ];

  for (const [h, m, expected] of cases) {
    const clk = getClock(istDate(h, m));
    assert.equal(clk.phase, expected, `Expected ${h}:${m} IST -> ${expected}, got ${clk.phase}`);
    assert.equal(clk.hour, h);
    assert.equal(clk.minute, m);
    assert.equal(clk.label, `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
});

test('phaseForHour wraps cleanly', () => {
  assert.equal(phaseForHour(5), 'dawn');
  assert.equal(phaseForHour(12), 'day');
  assert.equal(phaseForHour(18), 'sunset');
  assert.equal(phaseForHour(22), 'night');
});

test('hour and phase overrides work and ignore invalid values', () => {
  const base = istDate(12, 30); // day
  assert.equal(getClock(base, { hour: 6 }).phase, 'dawn');
  assert.equal(getClock(base, { hour: 6 }).label, '06:30');
  assert.equal(getClock(base, { phase: 'night' }).phase, 'night');
  assert.equal(getClock(base, { phase: 'SUNSET' }).phase, 'sunset');
  // Explicit phase wins over hour
  assert.equal(getClock(base, { hour: 12, phase: 'dawn' }).phase, 'dawn');
  // Invalid overrides fall back cleanly
  assert.equal(getClock(base, { hour: 99, phase: 'midnight' }).phase, 'day');
});

test('supports custom IANA timeZone for self-hosted users and safely falls back on invalid tz', () => {
  const utcNoon = new Date('2026-06-15T12:00:00Z');
  // Tokyo is UTC+9 -> 21:00 -> night
  const tokyo = getClock(utcNoon, { timeZone: 'Asia/Tokyo' });
  assert.equal(tokyo.hour, 21);
  assert.equal(tokyo.phase, 'night');
  // Invalid timezone string falls back to Asia/Kolkata (17:30 -> sunset) without throwing
  const fallback = getClock(utcNoon, { timeZone: 'Invalid/Zone' });
  assert.equal(fallback.hour, 17);
  assert.equal(fallback.phase, 'sunset');
});
