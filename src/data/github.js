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

export function buildGithubQuery(joinedYear, currentYear = new Date().getUTCFullYear()) {
  const startYear = Math.min(joinedYear, currentYear);
  const yearAliases = [];
  for (let y = startYear; y <= currentYear; y += 1) {
    // Use Dec 31 23:59:59Z; note: on leap years (366 days), GitHub GraphQL accepts
    // calendar year intervals up to 1 year; use Dec 31 00:00:00Z if leap year edge occurs,
    // actually YYYY-01-01T00:00:00Z to YYYY-12-31T23:59:59Z is standard on GitHub GraphQL.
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
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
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
    throw new Error(`GitHub GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${json.errors[0].message}`);
  }

  const user = json?.data?.user;
  if (!user) return null;

  const cal = user.contributionsCollection?.contributionCalendar;
  const rawWeeks = cal?.weeks ?? [];
  const weeks = rawWeeks.slice(-53).map((w) =>
    (w.contributionDays ?? []).reduce((sum, d) => sum + (d.contributionCount ?? 0), 0)
  );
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
  const currentYearCommits = user.contributionsCollection?.totalCommitContributions ?? 0;
  if (totalCommits < currentYearCommits) {
    totalCommits = currentYearCommits;
  }

  const repoNodes = user.repositories?.nodes ?? [];
  const stars = repoNodes.reduce((sum, r) => sum + (r?.stargazerCount ?? 0), 0);
  const todayISO = new Date().toISOString().slice(0, 10);

  return {
    name: user.name || username,
    weeks,
    days,
    contributionsYear: cal?.totalContributions ?? 0,
    totalCommits,
    streaks: computeStreaks(days, todayISO),
    prs: user.pullRequests?.totalCount ?? user.contributionsCollection?.totalPullRequestContributions ?? 0,
    repos: user.repositories?.totalCount ?? repoNodes.length,
    stars,
    followers: user.followers?.totalCount ?? 0,
    languages: aggregateLanguages(repoNodes),
  };
}
