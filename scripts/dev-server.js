import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import handler from '../api/banner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PREVIEW_DIR = path.join(ROOT, 'preview');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  let decodedPathname;
  try {
    decodedPathname = decodeURIComponent(url.pathname);
  } catch {
    res.statusCode = 400;
    res.end('Bad Request');
    return;
  }

  if (decodedPathname === '/api/banner') {
    await handler(req, res);
    return;
  }

  const targetName = decodedPathname === '/' ? 'index.html' : decodedPathname.replace(/^\/+/, '');
  const safePath = path.resolve(PREVIEW_DIR, targetName);
  if (!safePath.startsWith(PREVIEW_DIR + path.sep) && safePath !== PREVIEW_DIR) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  try {
    const content = await fs.readFile(safePath);
    const ext = path.extname(safePath).toLowerCase();
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 200;
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    if (decodedPathname === '/') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.statusCode = 200;
      res.end('Run `npm run preview` to generate preview/index.html, or visit /api/banner');
    } else {
      res.statusCode = 404;
      res.end('Not Found');
    }
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`GitBanner dev server listening on http://localhost:${PORT}`);
});
