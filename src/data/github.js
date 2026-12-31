import { formatIstDate } from '../time.js';

export function computeStreaks(days, todayISO) {
  if (!Array.isArray(days) || days.length === 0) {
    return { current: 0, longest: 0 };
  }

  const relevant = todayISO
    ? days.filter((d) => d.date <= todayISO)
    : days;

  if (relevant.length === 0) {
    return { current: 0, longest: 0 };
  }

  let longest = 0;
  let run = 0;
  for (const day of relevant) {
    if ((day.count ?? 0) > 0) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }

  let idx = relevant.length - 1;
  if ((relevant[idx].count ?? 0) === 0 && (!todayISO || relevant[idx].date === todayISO)) {
    idx -= 1;
  }

  let current = 0;
  while (idx >= 0 && (relevant[idx].count ?? 0) > 0) {
    current += 1;
    idx -= 1;
  }

  return { current, longest };
}

export function aggregateLanguages(repoNodes) {
  if (!Array.isArray(repoNodes) || repoNodes.length === 0) {
    return [];
  }

  const totals = new Map();
  let grandTotal = 0;

  for (const repo of repoNodes) {
    const edges = repo?.languages?.edges ?? [];
    for (const edge of edges) {
      const size = edge?.size ?? 0;
      const name = edge?.node?.name;
      if (!name || size <= 0) continue;
      const color = edge?.node?.color || '#888';
      const existing = totals.get(name);
      if (existing) {
        existing.size += size;
      } else {
        totals.set(name, { name, color, size });
      }
      grandTotal += size;
    }
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.values())
    .sort((a, b) => b.size - a.size)
    .slice(0, 5)
    .map((lang) => ({
      name: lang.name,
      color: lang.color,
      pct: Math.round((lang.size / grandTotal) * 100),
    }));
}

function safeRepoName(repo) {
  if (!repo?.name) return null;
  // Security/privacy guard: never leak private repository names into a public SVG
  return repo.isPrivate ? 'Private Repo' : repo.name;
}

/**
 * Aggregate per-day repository contribution counts from GitHub ContributionsCollection.
 * Masks private repository names and aligns exact event timestamps to Asia/Kolkata calendar dates.
 */
export function buildDailyRepos(collection) {
  const byDate = new Map();
  if (!collection || typeof collection !== 'object') return {};

  const addRepoCount = (dateISO, repoName, delta) => {
    if (!dateISO || !repoName || delta <= 0) return;
    let dayMap = byDate.get(dateISO);
    if (!dayMap) {
      dayMap = new Map();
      byDate.set(dateISO, dayMap);
    }
    dayMap.set(repoName, (dayMap.get(repoName) ?? 0) + delta);
  };

  // Daily-bucketed commit contributions (occurredAt YYYY-MM-DD is already calendar-aligned)
  for (const entry of collection.commitContributionsByRepository ?? []) {
    const name = safeRepoName(entry?.repository);
    if (!name) continue;
    for (const node of entry?.contributions?.nodes ?? []) {
      const dateISO = typeof node?.occurredAt === 'string' ? node.occurredAt.slice(0, 10) : '';
      addRepoCount(dateISO, name, node?.commitCount ?? 0);
    }
  }

  // Exact-timestamp PR and issue contributions (convert to IST calendar date)
  for (const list of [
    collection.pullRequestContributionsByRepository ?? [],
    collection.issueContributionsByRepository ?? [],
  ]) {
    for (const entry of list) {
      const name = safeRepoName(entry?.repository);
      if (!name) continue;
      for (const node of entry?.contributions?.nodes ?? []) {
        if (!node?.occurredAt) continue;
        addRepoCount(formatIstDate(node.occurredAt), name, 1);
      }
    }
  }

  // Exact-timestamp repository creation contributions
  for (const node of collection.repositoryContributions?.nodes ?? []) {
    const name = safeRepoName(node?.repository);
    if (!name || !node?.occurredAt) continue;
    addRepoCount(formatIstDate(node.occurredAt), name, 1);
  }

  const out = Object.create(null);
  for (const [dateISO, dayMap] of byDate.entries()) {
    out[dateISO] = Array.from(dayMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }
  return out;
}

export function buildCalendar(rawWeeks, dailyRepos = null) {
  if (!Array.isArray(rawWeeks) || rawWeeks.length === 0) return [];
  return rawWeeks.slice(-53).map((w) =>
    (w?.contributionDays ?? []).map((d, idx) => {
      const count = d.contributionCount ?? 0;
      const repos = count > 0 && dailyRepos && dailyRepos[d.date] ? dailyRepos[d.date] : [];
      return {
        date: d.date,
        count,
        weekday: typeof d.weekday === 'number' ? d.weekday : idx,
        repos,
      };
    })
  );
}

export function findPeakDay(calendar) {
  if (!Array.isArray(calendar)) return null;
  let peak = null;
  for (const week of calendar) {
    for (const day of week) {
      const count = day?.count ?? 0;
      if (count > 0 && (!peak || count >= peak.count)) {
        peak = { count, date: day.date };
      }
    }
  }
  return peak;
}

export function buildGithubQuery(joinedYear, currentYear = new Date().getUTCFullYear()) {
  const startYear = Math.min(joinedYear, currentYear);
  const yearAliases = [];
  for (let y = startYear; y <= currentYear; y += 1) {
    yearAliases.push(
      `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { totalCommitContributions restrictedContributionsCount }`
    );
  }

  return `query($login: String!) {
    user(login: $login) {
      name
      followers { totalCount }
      pullRequests { totalCount }
      repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
        totalCount
        nodes {
          stargazerCount
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node { name color }
            }
          }
        }
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        commitContributionsByRepository(maxRepositories: 50) {
          repository { name isPrivate }
          contributions(first: 100) {
            nodes { occurredAt commitCount }
          }
        }
        pullRequestContributionsByRepository(maxRepositories: 25) {
          repository { name isPrivate }
          contributions(first: 50) {
            nodes { occurredAt }
          }
        }
        issueContributionsByRepository(maxRepositories: 25) {
          repository { name isPrivate }
          contributions(first: 50) {
            nodes { occurredAt }
          }
        }
        repositoryContributions(first: 50) {
          nodes { occurredAt repository { name isPrivate } }
        }
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
              weekday
            }
          }
        }
      }
      ${yearAliases.join('\n      ')}
    }
  }`;
}

export async function fetchGithub(token, username, joinedYear = 2022, { signal } = {}) {
  if (!token) return null;

  const currentYear = new Date().getUTCFullYear();
  const query = buildGithubQuery(joinedYear, currentYear);

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'gitbanner',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
    signal,
  });

  if (!res.ok) {
    await res.body?.cancel?.().catch(() => {});
    throw new Error(`GitHub GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${json.errors[0].message}`);
  }

  const user = json?.data?.user;
  if (!user) return null;

  const collection = user.contributionsCollection;
  const cal = collection?.contributionCalendar;
  const rawWeeks = cal?.weeks ?? [];
  const dailyRepos = buildDailyRepos(collection);
  const calendar = buildCalendar(rawWeeks, dailyRepos);
  const peak = findPeakDay(calendar);
  const weeks = calendar.map((w) => w.reduce((sum, d) => sum + d.count, 0));
  const days = rawWeeks.flatMap((w) =>
    (w.contributionDays ?? []).map((d) => ({
      date: d.date,
      count: d.contributionCount ?? 0,
    }))
  );

  let totalCommits = 0;
  for (let y = Math.min(joinedYear, currentYear); y <= currentYear; y += 1) {
    totalCommits += user[`y${y}`]?.totalCommitContributions ?? 0;
  }
  const currentYearCommits = collection?.totalCommitContributions ?? 0;
  if (totalCommits < currentYearCommits) {
    totalCommits = currentYearCommits;
  }

  const repoNodes = user.repositories?.nodes ?? [];
  const stars = repoNodes.reduce((sum, r) => sum + (r?.stargazerCount ?? 0), 0);
  const todayISO = formatIstDate(new Date());

  return {
    name: user.name || username,
    weeks,
    days,
    calendar,
    peak,
    contributionsYear: cal?.totalContributions ?? 0,
    totalCommits,
    streaks: computeStreaks(days, todayISO),
    prs: user.pullRequests?.totalCount ?? collection?.totalPullRequestContributions ?? 0,
    repos: user.repositories?.totalCount ?? repoNodes.length,
    stars,
    followers: user.followers?.totalCount ?? 0,
    languages: aggregateLanguages(repoNodes),
  };
}
