// Képek előállítása a forrásokból – csak akkor kell futtatni, ha új fotó kerül fel,
// vagy változik a logó / a megosztási kép. Az eredmény a public/ mappába kerül (és
// onnan a buildbe), ezért a Cloudflare-en erre NINCS szükség.
//
//   npm install --no-save puppeteer-core      (egyszer; a gépre telepített Chrome-ot használja)
//   node tools/make-images.mjs                (csak a hiányzó fotóméreteket készíti el)
//   node tools/make-images.mjs --force        (mindent újra)
//   node tools/make-images.mjs --photos       (csak a fotók; a logóhoz, ikonokhoz nem nyúl)
//
// Mit készít?
//   public/kepek/munkak/w420|w640|w880|w1200/*.webp   kisebb változatok minden munkafotóból
//                                        (az eredeti, 1800 px-es fájl a legnagyobb lépcső)
//   public/assets/img/og-kep.jpg         megosztási előnézet (1200×630)
//   public/assets/img/email-logo.png     az e-mailek fejlécének logója (2×)
//   public/assets/img/logo-512.png       logó a keresőknek szóló adatokhoz
//   public/assets/img/icon-*.png, public/apple-touch-icon.png, public/favicon.ico
import http from 'node:http';
import path from 'node:path';
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { site } from '../site.config.mjs';
import { logoMark, logoSeal, iconSvg } from '../src/lib/icons.mjs';
import { photoByNo } from '../src/data/photos.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const force = process.argv.includes('--force');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

let puppeteer;
try {
  puppeteer = (await import(process.env.PUPPETEER_MODULE || 'puppeteer-core')).default;
} catch {
  console.error('Hiányzik a puppeteer-core. Telepítés: npm install --no-save puppeteer-core');
  process.exit(1);
}

// --- Kis helyi szerver: a public/ mappa + a menet közben összeállított HTML-ek ------
const virtual = new Map();
const MIME = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (virtual.has(url)) {
    res.writeHead(200, { 'content-type': MIME['.html'] });
    return res.end(virtual.get(url));
  }
  const file = path.join(pub, url);
  if (!file.startsWith(pub) || !existsSync(file)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();

const FONTS = `@font-face{font-family:'Big Shoulders';src:url('/assets/fonts/big-shoulders.woff2') format('woff2');font-weight:600 900}
@font-face{font-family:'Inter';src:url('/assets/fonts/inter.woff2') format('woff2');font-weight:400 700}`;
const C = { ink: '#1b1d1f', yellow: '#ffc20e' };

/** Egy HTML-részlet lefényképezése adott méretben. */
async function shot(name, { width, height, scale = 1, html, css = '', out, type = 'png', quality, transparent = false }) {
  virtual.set(`/__gen/${name}.html`, `<!doctype html><meta charset="utf-8"><style>${FONTS}*{box-sizing:border-box}html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;${transparent ? '' : `background:${C.ink};`}}svg{display:block}${css}</style>${html}`);
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.goto(`${base}/__gen/${name}.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(pub, out);
  await mkdir(path.dirname(file), { recursive: true });
  const buf = await page.screenshot({ type, quality, omitBackground: transparent, clip: { x: 0, y: 0, width, height } });
  await writeFile(file, buf);
  console.log(`  ✔ ${out}  (${width * scale}×${height * scale}, ${(buf.length / 1024).toFixed(0)} kB)`);
  return buf;
}

// --- 1) Fotók kisebb változatai ---------------------------------------------------------
// A böngésző mindig a kijelzőhöz legközelebbi méretet tölti le (srcset), ezért sok kis
// lépcső kell: így egy kis galériaképhez nem töltődik le a nagy fájl.
console.log('Munkafotók – méretlépcső:');
const srcDir = path.join(pub, 'kepek/munkak');
// A hosszabb oldal képpontban + WebP-minőség. A méretek egyezzenek a src/layout/parts.mjs listájával.
const STEPS = [
  { long: 420, q: 0.72 },
  { long: 640, q: 0.72 },
  { long: 880, q: 0.72 },
  { long: 1200, q: 0.78 },
];
virtual.set('/__gen/blank.html', '<!doctype html><meta charset="utf-8">');
await page.goto(`${base}/__gen/blank.html`);
let made = 0;
let bytes = 0;
for (const f of (await readdir(srcDir)).filter((n) => n.endsWith('.webp')).sort()) {
  const srcTime = (await stat(path.join(srcDir, f))).mtimeMs;
  const todo = [];
  for (const st of STEPS) {
    const target = path.join(srcDir, `w${st.long}`, f);
    if (force || !existsSync(target) || (await stat(target)).mtimeMs < srcTime) todo.push(st);
  }
  if (!todo.length) continue;
  const out = await page.evaluate(
    async (src, steps) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const res = {};
      for (const { long, q } of steps) {
        const k = long / Math.max(img.naturalWidth, img.naturalHeight);
        // Felezésenként kicsinyítünk: így élesebb marad, mint egyetlen nagy ugrással.
        let from = img;
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        while (w / 2 > img.naturalWidth * k) {
          w = Math.round(w / 2);
          h = Math.round(h / 2);
          const half = document.createElement('canvas');
          half.width = w;
          half.height = h;
          const hx = half.getContext('2d');
          hx.imageSmoothingQuality = 'high';
          hx.drawImage(from, 0, 0, w, h);
          from = half;
        }
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k);
        c.height = Math.round(img.naturalHeight * k);
        const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(from, 0, 0, c.width, c.height);
        res[long] = c.toDataURL('image/webp', q).split(',')[1];
      }
      return res;
    },
    `/kepek/munkak/${encodeURIComponent(f)}`,
    todo,
  );
  for (const st of todo) {
    const dir = path.join(srcDir, `w${st.long}`);
    await mkdir(dir, { recursive: true });
    const buf = Buffer.from(out[st.long], 'base64');
    await writeFile(path.join(dir, f), buf);
    bytes += buf.length;
    made++;
  }
}
console.log(`  ✔ ${made} új kép készült${made ? ` (${(bytes / 1024 / 1024).toFixed(1)} MB)` : ''} – a többi naprakész`);

if (process.argv.includes('--photos')) {
  await browser.close();
  server.close();
  console.log('\nKész (csak a fotók).');
  process.exit(0);
}

// --- 2) Logó és ikonok ------------------------------------------------------------------
console.log('Logó és ikonok:');
await shot('email-logo', {
  width: 224,
  height: 52,
  scale: 2,
  out: 'assets/img/email-logo.png',
  css: `.l{display:flex;align-items:center;gap:11px;height:52px;color:#fff;font-family:'Big Shoulders'}.n{font:800 24px/1 'Big Shoulders';letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}.t{margin-top:5px;font:700 13px/1 'Big Shoulders';letter-spacing:.078em;text-transform:uppercase;color:${C.yellow};white-space:nowrap}`,
  html: `<div class="l">${logoMark({ size: 48 })}<div><div class="n">${site.shortName}</div><div class="t">${site.tagline}</div></div></div>`,
});
await shot('logo-512', {
  width: 512,
  height: 512,
  out: 'assets/img/logo-512.png',
  css: `body{display:grid;place-items:center;background:${C.yellow}}`,
  html: logoSeal({ size: 460, uid: 'l512' }),
});
const iconPage = (svg) => `<div style="width:100%;height:100%">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
await shot('apple', { width: 180, height: 180, out: 'apple-touch-icon.png', html: iconPage(iconSvg({ rounded: false })) });
await shot('icon-192', { width: 192, height: 192, out: 'assets/img/icon-192.png', transparent: true, html: iconPage(iconSvg({ rounded: true })) });
await shot('icon-512', { width: 512, height: 512, out: 'assets/img/icon-512.png', transparent: true, html: iconPage(iconSvg({ rounded: true })) });
await shot('icon-maskable', { width: 512, height: 512, out: 'assets/img/icon-maskable-512.png', html: iconPage(iconSvg({ rounded: false, pad: 14 })) });

// favicon.ico: három méret egy fájlban (PNG-tartalommal, minden mai böngésző olvassa)
const icoSizes = [16, 32, 48];
const pngs = [];
for (const s of icoSizes) {
  virtual.set('/__gen/ico.html', `<!doctype html><style>html,body{margin:0}svg{display:block}</style>${iconSvg({ rounded: true }).replace('<svg ', `<svg width="${s}" height="${s}" `)}`);
  await page.setViewport({ width: s, height: s, deviceScaleFactor: 1 });
  await page.goto(`${base}/__gen/ico.html`);
  pngs.push(await page.screenshot({ type: 'png', omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } }));
}
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((png, i) => {
  const o = 6 + 16 * i;
  header.writeUInt8(icoSizes[i], o);
  header.writeUInt8(icoSizes[i], o + 1);
  header.writeUInt16LE(1, o + 4);
  header.writeUInt16LE(32, o + 6);
  header.writeUInt32LE(png.length, o + 8);
  header.writeUInt32LE(offset, o + 12);
  offset += png.length;
});
await writeFile(path.join(pub, 'favicon.ico'), Buffer.concat([header, ...pngs]));
console.log('  ✔ favicon.ico  (16, 32, 48 px)');

// --- 3) Megosztási előnézet (Facebook, Messenger, Viber…) ---------------------------------
console.log('Megosztási kép:');
const ogPhoto = photoByNo(22);
const counties = site.counties.map((c) => c.name.replace(' megye', '')).join(' · ');
await shot('og', {
  width: 1200,
  height: 630,
  out: 'assets/img/og-kep.jpg',
  type: 'jpeg',
  quality: 86,
  css: `body{position:relative;font-family:'Inter';color:#fff}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% 50%}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,21,23,.96) 0%,rgba(20,21,23,.86) 40%,rgba(20,21,23,.25) 78%,rgba(20,21,23,.1) 100%)}
.c{position:absolute;inset:0;padding:56px 64px 0;display:flex;flex-direction:column}
.b{display:flex;align-items:center;gap:18px}
.n{font:800 38px/1 'Big Shoulders';letter-spacing:.03em;text-transform:uppercase}
.t{margin-top:8px;font:700 20px/1 'Big Shoulders';letter-spacing:.078em;text-transform:uppercase;color:${C.yellow}}
h1{margin:auto 0 0;font:800 92px/.98 'Big Shoulders';letter-spacing:.012em;text-transform:uppercase}
h1 em{display:block;font-style:normal;color:${C.yellow}}
.f{display:flex;align-items:center;gap:26px;margin:34px 0 58px}
.p{padding:14px 26px;border-radius:10px;background:${C.yellow};color:${C.ink};font:800 40px/1 'Big Shoulders';letter-spacing:.04em}
.s{font:600 22px/1.3 'Inter';color:rgba(255,255,255,.9)}
.hz{position:absolute;left:0;right:0;bottom:0;height:18px;background:repeating-linear-gradient(-45deg,${C.yellow} 0,${C.yellow} 20px,${C.ink} 20px,${C.ink} 40px)}`,
  html: `<img class="bg" src="/kepek/munkak/${ogPhoto.file}.webp" alt=""><div class="sh"></div>
<div class="c">
  <div class="b">${logoMark({ size: 78 })}<div><div class="n">${site.shortName}</div><div class="t">${site.tagline}</div></div></div>
  <h1>Gépi földmunka és fuvarozás <em>Tapolcán és környékén</em></h1>
  <div class="f"><span class="p">${site.phone.display}</span><span class="s">Saját géppark<br>${counties} megye</span></div>
</div><div class="hz"></div>`,
});

await browser.close();
server.close();
console.log('Kész.');
