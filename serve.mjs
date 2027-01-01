// Serves the built app from dist/ (run `npm run build` first), then open http://localhost:5178
// A second port relays the live apple-os site so its frame can report the Escape key back to the office.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url)), PORT = Number(process.env.PORT) || 5178, RELAY = 5179, UPSTREAM = 'https://apple-os-sand.vercel.app';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] + '; charset=utf-8', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(PORT, '127.0.0.1', () => console.log(`Bayview office: http://localhost:${PORT}`));

const ESCAPE = `<script>addEventListener('keydown',function(e){if(e.key==='Escape')parent.postMessage('apple-os:escape','*')},true)</script>`;
const pass = ['content-type', 'content-range', 'accept-ranges', 'cache-control', 'etag', 'last-modified', 'location'];

createServer(async (req, res) => {
  const from = req.headers.origin ?? '', cors = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(from) ? { 'access-control-allow-origin': from } : {};
  try {
    if (req.url === '/__relay') { const r = await fetch(UPSTREAM, { method: 'HEAD', signal: AbortSignal.timeout(5000) }); res.writeHead(r.ok ? 204 : 502, cors); res.end(); return; }
    const url = new URL(req.url, UPSTREAM); if (url.origin !== UPSTREAM) { res.writeHead(400); res.end(); return; }
    const headers = {}; for (const h of ['accept', 'range', 'rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-url', 'content-type', 'if-none-match']) if (req.headers[h]) headers[h] = req.headers[h];
    const gone = new AbortController(); res.on('close', () => gone.abort());
    const r = await fetch(url, { method: req.method, headers, redirect: 'manual', signal: gone.signal, ...(req.method === 'GET' || req.method === 'HEAD' ? {} : { body: Readable.toWeb(req), duplex: 'half' }) });
    const out = {}; for (const h of pass) if (r.headers.get(h)) out[h] = r.headers.get(h);
    if (out['content-type']?.startsWith('text/html')) { const html = (await r.text()).replace(/<head[^>]*>/, (m) => m + ESCAPE); delete out.etag; res.writeHead(r.status, out); res.end(html); return; }
    res.writeHead(r.status, out); if (!r.body) { res.end(); return; }
    Readable.fromWeb(r.body).on('error', () => res.destroy()).pipe(res);
  } catch (e) {
    if (req.url === '/__relay') console.warn(`apple-os relay cannot connect: ${e.cause?.code ?? e.message}. If antivirus inspects HTTPS, set NODE_EXTRA_CA_CERTS to its certificate.`);
    if (!res.headersSent) res.writeHead(502, cors); res.end();
  }
}).on('error', (e) => console.warn(`apple-os relay is off (${e.code}). Computers still work; leave them with the Exit button.`)).listen(RELAY, '127.0.0.1');
