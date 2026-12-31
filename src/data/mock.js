// Deterministic mock data matching redx7988's sparse ~80-contribution year
const MOCK_WEEKS = [
  0, 0, 1, 0, 0, 2, 0, 0, 0, 6, 1, 0, 0,
  0, 3, 2, 0, 0, 1, 0, 0, 2, 0, 1, 4, 3,
  0, 2, 5, 1, 0, 0, 11, 2, 0, 1, 3, 4, 2,
  1, 0, 0, 1, 0, 0, 2, 1, 0, 0, 3, 2, 1, 9,
];

export const MOCK_DATA = {
  github: {
    name: 'RITIK RAJ',
    weeks: MOCK_WEEKS,
    days: [],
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
