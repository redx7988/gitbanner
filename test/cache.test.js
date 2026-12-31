import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/banner.js';
import { getData, clearCache } from '../src/data/index.js';

function createMockRes() {
  const headers = new Map();
  let body = '';
  return {
    statusCode: 200,
    setHeader(k, v) {
      headers.set(k.toLowerCase(), v);
    },
    getHeader(k) {
      return headers.get(k.toLowerCase());
    },
    end(chunk = '') {
      body = String(chunk);
    },
    get body() {
      return body;
    },
  };
}

test('API handler enforces GET/HEAD methods and sets CSP + nosniff security headers', async () => {
  const postRes = createMockRes();
  await handler({ method: 'POST', url: '/api/banner?mock=1' }, postRes);
  assert.equal(postRes.statusCode, 405);
  assert.equal(postRes.getHeader('allow'), 'GET, HEAD');

  const headRes = createMockRes();
  await handler({ method: 'HEAD', url: '/api/banner?mock=1' }, headRes);
  assert.equal(headRes.statusCode, 200);
  assert.equal(headRes.body, '');
  assert.equal(headRes.getHeader('x-content-type-options'), 'nosniff');
  assert.ok(headRes.getHeader('content-security-policy')?.includes("default-src 'none'"));

  const getRes = createMockRes();
  await handler({ method: 'GET', url: '/api/banner?mock=1&phase=night' }, getRes);
  assert.equal(getRes.statusCode, 200);
  assert.ok(getRes.body.startsWith('<svg '));
});

test('getData cache stays bounded without leaking memory across many distinct configs', async () => {
  clearCache();
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return {
      ok: true,
      async json() {
        return { data: { matchedUser: null } };
      },
    };
  };

  try {
    // Issue 24 distinct keys (> MAX_CACHE_ENTRIES = 16) + concurrent duplicate calls
    const concurrent = await Promise.all([
      getData({ token: '', config: { username: 'u0', leetcode: 'lc0', joinedYear: 2022 } }),
      getData({ token: '', config: { username: 'u0', leetcode: 'lc0', joinedYear: 2022 } }),
      getData({ token: '', config: { username: 'u0', leetcode: 'lc0', joinedYear: 2022 } }),
    ]);
    assert.equal(calls, 1, 'Concurrent identical requests must coalesce into 1 fetch');
    assert.equal(concurrent.length, 3);

    for (let i = 1; i <= 24; i += 1) {
      await getData({
        token: '',
        config: { username: `u${i}`, leetcode: `lc${i}`, joinedYear: 2022 },
      });
    }
    // u0 should have been evicted once 24 > 16 entries were written
    const beforeCheck = calls;
    await getData({ token: '', config: { username: 'u0', leetcode: 'lc0', joinedYear: 2022 } });
    assert.equal(calls, beforeCheck + 1, 'Oldest entry must be evicted when cache reaches max capacity');
  } finally {
    globalThis.fetch = originalFetch;
    clearCache();
  }
});
