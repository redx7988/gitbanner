import CONFIG from '../src/config.js';
import { getClock } from '../src/time.js';
import { getTheme } from '../src/themes.js';
import { getData } from '../src/data/index.js';
import { renderBanner, renderFallbackBanner } from '../src/render/index.js';

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:"
  );
  res.setHeader(
    'Cache-Control',
    'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
  );

  if (method === 'HEAD') {
    res.statusCode = 200;
    res.end();
    return;
  }

  try {
    const url = new URL(req.url || '/api/banner', 'http://localhost');
    const phase = url.searchParams.get('phase') ?? undefined;
    const hourParam = url.searchParams.get('hour');
    const hour = hourParam !== null && hourParam !== '' ? Number(hourParam) : undefined;
    const mock = url.searchParams.get('mock') === '1';

    const data = await getData({
      token: process.env.GITHUB_TOKEN,
      mock,
      config: CONFIG,
    });
    const clock = getClock(new Date(), { hour, phase, timeZone: CONFIG.timeZone });
    const theme = getTheme(clock.phase);
    const svg = renderBanner({ data, clock, theme, config: CONFIG });

    res.statusCode = 200;
    res.end(svg);
  } catch {
    res.statusCode = 200;
    res.end(renderFallbackBanner(CONFIG));
  }
}
