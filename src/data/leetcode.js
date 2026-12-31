const LEETCODE_QUERY = `query($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    profile { ranking }
    submitStatsGlobal {
      acSubmissionNum { difficulty count }
    }
  }
}`;

export async function fetchLeetcode(username, { signal } = {}) {
  if (!username) return null;

  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/u/${username}/`,
      'User-Agent': 'Mozilla/5.0',
    },
    body: JSON.stringify({
      query: LEETCODE_QUERY,
      variables: { username },
    }),
    signal,
  });

  if (!res.ok) {
    await res.body?.cancel?.().catch(() => {});
    throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  const matched = json?.data?.matchedUser;
  if (!matched) return null;

  const allList = json?.data?.allQuestionsCount ?? [];
  const acList = matched?.submitStatsGlobal?.acSubmissionNum ?? [];

  const getCount = (list, diff) =>
    list.find((item) => item.difficulty === diff)?.count ?? 0;

  return {
    solved: getCount(acList, 'All'),
    totalQuestions: getCount(allList, 'All'),
    easy: getCount(acList, 'Easy'),
    medium: getCount(acList, 'Medium'),
    hard: getCount(acList, 'Hard'),
    easyTotal: getCount(allList, 'Easy'),
    mediumTotal: getCount(allList, 'Medium'),
    hardTotal: getCount(allList, 'Hard'),
    ranking: matched?.profile?.ranking ?? null,
  };
}
