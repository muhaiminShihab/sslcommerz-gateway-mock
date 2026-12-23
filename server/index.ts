import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './config.ts';
import { createMockHandler } from './handler.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('The web pages are not built yet. Run "npm run build" first.');
  process.exit(1);
}

const config = readConfig(process.env, join(ROOT, '.data', 'sessions.json'));
const mock = createMockHandler(config);

/** Read for every page, so a new build works without restarting the server. */
const readIndexHtml = () =>
  readFileSync(join(DIST, 'index.html'), 'utf8').replace(
    '<base href="/" />',
    `<base href="${config.basePath}/" />`,
  );

/** A built file for this path, or null when the path is a page of the app. */
function findFile(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const file = resolve(DIST, `.${decoded}`);
  if (!file.startsWith(DIST + sep) || decoded.includes('\0')) return null;
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

const server = createServer(async (request, response) => {
  if (await mock.handle(request, response)) return;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const { basePath } = config;
  const path = basePath && pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname;
  const file = path === '/index.html' ? null : findFile(path);
  const isPage = !file && !/^\/assets\//.test(path);
  if (!file && !isPage) {
    response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    return;
  }

  response.writeHead(200, {
    'Content-Type': file ? (CONTENT_TYPES[extname(file)] ?? 'application/octet-stream') : CONTENT_TYPES['.html'],
    // Built assets carry a hash in their name, so they never change.
    'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (request.method === 'HEAD') response.end();
  else if (file) createReadStream(file).pipe(response);
  else response.end(readIndexHtml());
});

const port = Number(process.env.PORT ?? 4000);
server.listen(port, () => {
  console.log(`SSLCommerz Gateway Mock: ${config.publicUrl ?? `http://localhost:${port}`}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    mock.gateway.close();
    process.exit(0);
  });
}
