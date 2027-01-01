import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import CONFIG from '../src/config.js';
import { fetchGithub } from '../src/data/github.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '..', 'src', 'data', 'snapshot.json');

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.error('GITHUB_TOKEN is required to refresh src/data/snapshot.json');
    process.exit(1);
  }

  const github = await fetchGithub(token, CONFIG.username, CONFIG.joinedYear);
  if (!github) {
    console.error('Failed to fetch GitHub profile data');
    process.exit(1);
  }

  // Omit raw flat `days` list if redundant? Keep `days` empty or compact?
  // Wait: renderers only use `weeks`, `calendar`, `peak`, `contributionsYear`, `totalCommits`,
  // `streaks`, `prs`, `repos`, `stars`, `followers`, `languages`, `name`.
  const compact = {
    username: CONFIG.username,
    name: github.name,
    weeks: github.weeks,
    calendar: github.calendar,
    peak: github.peak,
    contributionsYear: github.contributionsYear,
    totalCommits: github.totalCommits,
    streaks: github.streaks,
    prs: github.prs,
    repos: github.repos,
    stars: github.stars,
    followers: github.followers,
    languages: github.languages,
  };

  await fs.writeFile(OUT_PATH, `${JSON.stringify(compact, null, 2)}\n`, 'utf-8');
  console.log(`Updated ${OUT_PATH} (${github.contributionsYear} contributions)`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
