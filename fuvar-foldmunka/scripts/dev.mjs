// Helyi előnézet:  npm run dev  →  http://localhost:8788
//
//  – elkészíti az előnézeti változatot (dist/), és kiszolgálja;
//  – ha a src/, public/, functions/ mappában vagy a site.config.mjs-ben változik valami,
//    újraépít, és a böngészőben megnyitott oldal magától frissül;
//  – az ajánlatkérő űrlapot ugyanaz a kód fogadja, mint élesben (functions/api/ajanlatkeres.js).
//    Ha a .dev.vars fájlban nincs RESEND_API_KEY, próbaüzemben fut: nem küld levelet,
//    csak kiírja a terminálba, mit küldene.
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const PORT = Number(process.env.PORT) || 8788;
const HOST = process.env.HOST || 'localhost';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// --- Build (külön folyamatban, hogy mindig a friss forrásból dolgozzon) --------------
let building = null;
function build() {
  if (building) return building;
  building = new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(root, 'scripts/build.mjs'), '--quiet'], { stdio: 'inherit', cwd: root });
    child.on('exit', (code) => {
      building = null;
      resolve(code === 0);
    });
  });
  return building;
}

// --- A dist/_headers szabályai (hogy helyben is az éles fejlécekkel fusson az oldal) ----
async function headerRules() {
  const rules = [];
  let current = null;
  let text = '';
  try {
    text = await readFile(path.join(dist, '_headers'), 'utf8');
  } catch {
    return rules;
  }
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      current = { pattern: raw.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const i = raw.indexOf(':');
      if (i > 0) current.headers[raw.slice(0, i).trim()] = raw.slice(i + 1).trim();
    }
  }
  return rules;
}
const matches = (pattern, url) => (pattern.endsWith('*') ? url.startsWith(pattern.slice(0, -1)) : url === pattern);

// --- Környezeti változók a függvénynek: .dev.vars (KULCS=érték soronként) ---------------
async function devVars() {
  const env = {};
  try {
    const text = await readFile(path.join(root, '.dev.vars'), 'utf8');
    for (const line of text.split('\n')) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !line.trim().startsWith('#')) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  } catch {
    /* nincs .dev.vars – próbaüzem */
  }
  return env;
}

// --- Automatikus frissítés a böngészőben --------------------------------------------------
const clients = new Set();
const RELOAD_JS = `new EventSource('/__dev/events').onmessage = function () { location.reload(); };`;
const notifyReload = () => clients.forEach((res) => res.write('data: reload\n\n'));

// --- Az űrlapot fogadó függvény futtatása -----------------------------------------------------
async function runFunction(req, res, url) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const env = await devVars();
  const dryRun = !env.RESEND_API_KEY;
  if (dryRun) env.EMAIL_DRY_RUN = '1';

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const request = new Request(url.href, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body });

  // Minden kérésnél frissen töltjük be, így a függvény módosítása újraindítás nélkül érvényesül.
  const mod = await import(`${pathToFileURL(path.join(root, 'functions/api/ajanlatkeres.js')).href}?t=${Date.now()}`);
  const pending = [];
  const handler = req.method === 'POST' ? mod.onRequestPost : mod.onRequest;
  const response = await handler({ request, env, waitUntil: (p) => pending.push(p) });
  await Promise.allSettled(pending);

  if (req.method === 'POST') {
    let summary = '';
    try {
      const f = JSON.parse(body.toString('utf8'));
      summary = ` – ${f.nev || '?'} <${f.email || '?'}>`;
    } catch {
      /* nem JSON (hagyományos űrlapküldés) */
    }
    console.log(`  ✉ ajánlatkérés${summary} → ${response.status}${dryRun ? '  (próbaüzem: nincs RESEND_API_KEY a .dev.vars-ban, levél nem ment ki)' : ''}`);
  }
  const out = {};
  response.headers.forEach((v, k) => (out[k] = v));
  res.writeHead(response.status, out);
  res.end(Buffer.from(await response.arrayBuffer()));
}

// --- Statikus kiszolgálás ---------------------------------------------------------------------
async function resolveFile(pathname) {
  const clean = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = path.join(dist, clean);
  if (!file.startsWith(dist)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    // A Cloudflare Pages a .html végződés nélküli címet is kiszolgálja.
    return existsSync(`${file}.html`) ? `${file}.html` : null;
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  try {
    if (url.pathname === '/__dev/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
      res.write('retry: 500\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (url.pathname === '/__dev/reload.js') {
      res.writeHead(200, { 'content-type': MIME['.js'], 'cache-control': 'no-store' });
      return res.end(RELOAD_JS);
    }
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/ajanlatkeres') return await runFunction(req, res, url);
      res.writeHead(404, { 'content-type': MIME['.json'] });
      return res.end('{"ok":false,"error":"not_found"}');
    }

    if (building) await building;
    let file = await resolveFile(url.pathname);
    let status = 200;
    // Könyvtárcím perjel nélkül → átirányítás (mint a Cloudflare-en).
    if (file && file.endsWith(`${path.sep}index.html`) && !url.pathname.endsWith('/') && !url.pathname.endsWith('index.html')) {
      res.writeHead(308, { location: `${url.pathname}/${url.search}` });
      return res.end();
    }
    if (!file) {
      file = path.join(dist, '404.html');
      status = 404;
    }
    const headers = { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' };
    for (const rule of await headerRules()) {
      if (!matches(rule.pattern, url.pathname)) continue;
      for (const [k, v] of Object.entries(rule.headers)) {
        // Helyben nincs HTTPS; a gyorsítótárat lejjebb külön állítjuk be.
        if (k.toLowerCase() === 'cache-control') continue;
        headers[k] = k.toLowerCase() === 'content-security-policy' ? v.replace(/;?\s*upgrade-insecure-requests/, '') : v;
      }
    }
    headers['cache-control'] = 'no-store';
    // Képek, betűk, stíluslap: jöhetnek a böngésző gyorsítótárából (mint élesben), de minden
    // kérésnél megkérdezzük, változott-e a fájl – így helyben sem villannak újra a képek
    // lapozáskor, és elavult fájl sem ragad be.
    if (status === 200 && !file.endsWith('.html')) {
      const modified = new Date(Math.floor((await stat(file)).mtimeMs / 1000) * 1000).toUTCString();
      headers['cache-control'] = 'no-cache';
      headers['last-modified'] = modified;
      if (req.headers['if-modified-since'] === modified) {
        res.writeHead(304, headers);
        return res.end();
      }
    }
    let data = await readFile(file);
    if (file.endsWith('.html') && !url.pathname.startsWith('/email-elonezet/k') && !url.pathname.startsWith('/email-elonezet/e')) {
      data = Buffer.from(data.toString('utf8').replace('</body>', '<script src="/__dev/reload.js"></script>\n</body>'));
    }
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Hiba a fejlesztői szerverben – részletek a terminálban.');
  }
});

// --- Indítás + figyelés -----------------------------------------------------------------------
if (!(await build())) process.exit(1);

let timer = null;
const onChange = (_event, file) => {
  if (file && /(^|[/\\])(\.DS_Store|dist)([/\\]|$)/.test(String(file))) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (await build()) {
      console.log(`  ↻ újraépítve  ${new Date().toLocaleTimeString('hu-HU')}`);
      notifyReload();
    }
  }, 150);
};
for (const target of ['src', 'public', 'functions', 'site.config.mjs']) {
  try {
    watch(path.join(root, target), { recursive: true }, onChange);
  } catch {
    watch(path.join(root, target), onChange);
  }
}

server.listen(PORT, HOST, () => {
  console.log(`\n  Előnézet:        http://${HOST}:${PORT}/`);
  console.log(`  E-mail-előnézet: http://${HOST}:${PORT}/email-elonezet/`);
  console.log('  Leállítás:       Ctrl + C\n');
});
