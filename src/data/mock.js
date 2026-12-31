import { mulberry32 } from '../render/util.js';
import { findPeakDay } from './github.js';

// Deterministic mock data matching redx7988's sparse ~80-contribution year
const MOCK_WEEKS = [
  0, 0, 1, 0, 0, 2, 0, 0, 0, 6, 1, 0, 0,
  0, 3, 2, 0, 0, 1, 0, 0, 2, 0, 1, 4, 3,
  0, 2, 5, 1, 0, 0, 11, 2, 0, 1, 3, 4, 2,
  1, 0, 0, 1, 0, 0, 2, 1, 0, 0, 3, 2, 1, 9,
];

const MOCK_REPO_POOL = [
  'DSA-PRACTICE',
  'MoboLink',
  'RExchange',
  'academic-progress-and-tracker',
  'redx7988.github.io',
];

function buildMockCalendar() {
  const rng = mulberry32(777);
  const repoRng = mulberry32(7988);
  const startMs = Date.UTC(2025, 11, 28); // Sunday 2025-12-28
  const dayMs = 24 * 60 * 60 * 1000;
  const calendar = [];

  for (let w = 0; w < MOCK_WEEKS.length; w += 1) {
    const numDays = w === MOCK_WEEKS.length - 1 ? 5 : 7;
    const counts = Array(numDays).fill(0);
    let remaining = MOCK_WEEKS[w];
    while (remaining > 0) {
      const d = Math.floor(rng() * numDays);
      counts[d] += 1;
      remaining -= 1;
    }

    const week = [];
    for (let d = 0; d < numDays; d += 1) {
      const dt = new Date(startMs + (w * 7 + d) * dayMs);
      const iso = dt.toISOString().slice(0, 10);
      const total = counts[d];
      const repos = [];
      if (total > 0) {
        const primary = MOCK_REPO_POOL[Math.floor(repoRng() * MOCK_REPO_POOL.length)];
        if (total >= 4 && repoRng() > 0.4) {
          const split = Math.max(1, Math.floor(total * 0.65));
          let secondary = MOCK_REPO_POOL[Math.floor(repoRng() * MOCK_REPO_POOL.length)];
          if (secondary === primary) secondary = 'redx7988';
          repos.push({ name: primary, count: split }, { name: secondary, count: total - split });
        } else {
          repos.push({ name: primary, count: total });
        }
      }
      week.push({ date: iso, count: total, weekday: d, repos });
    }
    calendar.push(week);
  }
  return calendar;
}

const MOCK_CALENDAR = buildMockCalendar();
const MOCK_PEAK = findPeakDay(MOCK_CALENDAR);

export const MOCK_DATA = {
  github: {
    name: 'RITIK RAJ',
    weeks: MOCK_WEEKS,
    days: MOCK_CALENDAR.flat().map(({ date, count }) => ({ date, count })),
    calendar: MOCK_CALENDAR,
    peak: MOCK_PEAK,
    contributionsYear: 80,
    totalCommits: 184,
    streaks: {
      current: 4,
      longest: 9,
    },
    prs: 1,
    repos: 11,
    stars: 0,
    followers: 0,
    languages: [
      { name: 'C++', color: '#f34b7d', pct: 42 },
      { name: 'TypeScript', color: '#3178c6', pct: 24 },
      { name: 'Java', color: '#b07219', pct: 16 },
      { name: 'Rust', color: '#dea584', pct: 11 },
      { name: 'HTML', color: '#e34c26', pct: 7 },
    ],
  },
  leetcode: {
    solved: 142,
    totalQuestions: 3450,
    easy: 74,
    medium: 56,
    hard: 12,
    easyTotal: 860,
    mediumTotal: 1800,
    hardTotal: 790,
    ranking: 412890,
  },
};
