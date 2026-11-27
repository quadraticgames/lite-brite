// Minimal static server for Railway: serves the Vite build in ./dist,
// falls back to index.html for client-side routes (e.g. /stencil-creator).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 3000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

async function send(res, file, status = 200) {
  const body = await readFile(file);
  const ext = path.extname(file).toLowerCase();
  // Hashed build assets never change; everything else should revalidate.
  const cache = file.includes(`${path.sep}assets${path.sep}`)
    ? 'public, max-age=31536000, immutable'
    : 'no-cache';
  res.writeHead(status, {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': cache,
  });
  res.end(body);
}

http
  .createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = path.normalize(path.join(DIST, urlPath));
      if (!file.startsWith(DIST)) {
        res.writeHead(403).end();
        return;
      }
      const info = await stat(file).catch(() => null);
      if (info?.isFile()) return await send(res, file);
      // Unknown path: let React Router handle it.
      return await send(res, path.join(DIST, 'index.html'));
    } catch (err) {
      console.error(err);
      res.writeHead(500).end('Server error');
    }
  })
  .listen(PORT, '0.0.0.0', () => console.log(`Lite-Brite listening on port ${PORT}`));
