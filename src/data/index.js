import CONFIG from '../config.js';
import { fetchGithub } from './github.js';
import { fetchLeetcode } from './leetcode.js';
import { MOCK_DATA } from './mock.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const DEGRADED_TTL_MS = 30 * 1000;
const FETCH_TIMEOUT_MS = 4000;
const MAX_CACHE_ENTRIES = 16;

const cache = new Map();
const inFlight = new Map();

async function withTimeout(fn) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

function writeCache(key, value, ttlMs) {
  const now = Date.now();
  // Prune expired entries first to prevent unbounded memory growth
  for (const [k, entry] of cache.entries()) {
    if (now >= entry.expiresAt) {
      cache.delete(k);
    }
  }
  if (!cache.has(key) && cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: now + ttlMs });
}

export async function getData({ token, mock = false, config = CONFIG } = {}) {
  if (mock) {
    return MOCK_DATA;
  }

  const cacheKey = `${config.username}:${config.leetcode}:${token ? 'auth' : 'anon'}`;
  const now = Date.now();
  const cached = cache.get(cacheKey);
  if (cached && now < cached.expiresAt) {
    return cached.value;
  }

  // Coalesce concurrent requests on cache miss to prevent upstream API stampedes
  const pending = inFlight.get(cacheKey);
  if (pending) {
    return pending;
  }

  const staleValue = cached?.value ?? null;

  const task = (async () => {
    const [ghResult, lcResult] = await Promise.allSettled([
      token
        ? withTimeout((signal) =>
            fetchGithub(token, config.username, config.joinedYear, { signal })
          )
        : Promise.resolve(null),
      withTimeout((signal) => fetchLeetcode(config.leetcode, { signal })),
    ]);

    const ghFresh = ghResult.status === 'fulfilled' ? ghResult.value : null;
    const lcFresh = lcResult.status === 'fulfilled' ? lcResult.value : null;

    // Prefer fresh data; fall back to last known good stale slice if a transient timeout occurs
    const value = {
      github: ghFresh ?? (token ? staleValue?.github ?? null : null),
      leetcode: lcFresh ?? staleValue?.leetcode ?? null,
    };

    const isHealthy = (!token || Boolean(ghFresh)) && Boolean(lcFresh);
    writeCache(cacheKey, value, isHealthy ? CACHE_TTL_MS : DEGRADED_TTL_MS);
    return value;
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(cacheKey);
  }
}

export function clearCache() {
  cache.clear();
  inFlight.clear();
}
