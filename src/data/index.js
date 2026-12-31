import CONFIG from '../config.js';
import { fetchGithub } from './github.js';
import { fetchLeetcode } from './leetcode.js';
import { MOCK_DATA } from './mock.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4000;

const cache = new Map();

async function withTimeout(fn) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

export async function getData({ token, mock = false, config = CONFIG } = {}) {
  if (mock) {
    return MOCK_DATA;
  }

  const cacheKey = `${config.username}:${config.leetcode}:${token ? 'auth' : 'anon'}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.value;
  }

  const [ghResult, lcResult] = await Promise.allSettled([
    token
      ? withTimeout((signal) =>
          fetchGithub(token, config.username, config.joinedYear, { signal })
        )
      : Promise.resolve(null),
    withTimeout((signal) => fetchLeetcode(config.leetcode, { signal })),
  ]);

  const value = {
    github: ghResult.status === 'fulfilled' ? ghResult.value : null,
    leetcode: lcResult.status === 'fulfilled' ? lcResult.value : null,
  };

  cache.set(cacheKey, { at: Date.now(), value });
  return value;
}

export function clearCache() {
  cache.clear();
}
