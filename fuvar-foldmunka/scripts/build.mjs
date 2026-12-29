// A weboldal előállítása: src/ + public/ + site.config.mjs  →  dist/
//
//   node scripts/build.mjs          előnézeti változat (a keresők elől rejtve, e-mail-előnézettel)
//   node scripts/build.mjs --prod   éles változat (csak akkor készül el, ha minden kötelező adat megvan)
//
// Cloudflare Pages-en: build parancs „npm run build”, kimeneti mappa „dist”.
// Az éles változathoz a SITE_ENV=production környezeti változót kell beállítani.
import { rm, mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { site, siteUrl, missingForLaunch, openQuestions } from '../site.config.mjs';
import { INLINE_BOOT } from '../src/layout/base.mjs';
import { iconSvg } from '../src/lib/icons.mjs';
import { photos, isPublishable } from '../src/data/photos.mjs';
import { services, serviceUrl } from '../src/data/services.mjs';
import { homePage } from '../src/pages/home.mjs';
import { servicePage } from '../src/pages/service.mjs';
import { imprintPage, privacyPage } from '../src/pages/legal.mjs';
import { notFoundPage, thanksPage, sendErrorPage, emailPreviewPage, emailPreviewFiles } from '../src/pages/misc.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const prod = process.argv.includes('--prod') || process.env.SITE_ENV === 'production';
const quiet = process.argv.includes('--quiet');
const log = (...a) => quiet || console.log(...a);

// --- Éles változat csak teljes adatokkal ---------------------------------------
const missing = missingForLaunch();
if (prod && missing.length) {
  console.error('\n✖ Az éles változat nem készíthető el, mert hiányzik néhány kötelező adat a site.config.mjs-ből:\n');
  for (const m of missing) console.error(`   – ${m}`);
  console.error('\nElőnézethez futtassa: npm run build\n');
  process.exit(1);
}

const baseUrl = (prod ? siteUrl : process.env.CF_PAGES_URL || siteUrl).replace(/\/$/, '');
const sha = (data, enc = 'hex') => createHash('sha256').update(data).digest(enc);
const write = async (rel, data) => {
  const file = path.join(dist, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
};

// --- 1) Tiszta dist + a public/ mappa átmásolása ---------------------------------
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
// A közzé nem tehető fotók fájljai se kerüljenek ki (a címük kitalálható lenne).
const hidden = new Set(photos.filter((p) => !isPublishable(p)).map((p) => `${p.file}.webp`));
await cp(path.join(root, 'public'), dist, { recursive: true, filter: (src) => !src.endsWith('.DS_Store') && !hidden.has(path.basename(src)) });

// --- 2) Stíluslap és szkript: összefűzés, tömörítés, tartalom szerinti fájlnév ------
// A fájlnévben lévő lenyomat miatt a böngésző korlátlan ideig tárolhatja őket:
// ha a tartalom változik, a név is változik.
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}
const styleDir = path.join(root, 'src/styles');
const styleFiles = (await readdir(styleDir)).filter((f) => f.endsWith('.css')).sort();
const cssSource = (await Promise.all(styleFiles.map((f) => readFile(path.join(styleDir, f), 'utf8')))).join('\n');
const css = minifyCss(cssSource);
// A böngészős szkriptbe bemásoljuk az űrlap közös mezőszabályait (a szerver ugyanezt a fájlt használja).
const INCLUDE_MARK = '/* @include validation */';
const jsSource = await readFile(path.join(root, 'src/scripts/site.js'), 'utf8');
const rules = (await readFile(path.join(root, 'src/shared/validation.mjs'), 'utf8')).replace(/^export /gm, '');
if (!jsSource.includes(INCLUDE_MARK)) throw new Error(`A src/scripts/site.js fájlból hiányzik a jel: ${INCLUDE_MARK}`);
const js = jsSource.replace(INCLUDE_MARK, () => rules);

const assets = {
  css: `/assets/build/site.${sha(css).slice(0, 10)}.css`,
  js: `/assets/build/site.${sha(js).slice(0, 10)}.js`,
};
await write(assets.css, css);
await write(assets.js, js);

// --- 3) Oldalak -------------------------------------------------------------------
const ctx = { baseUrl, prod, year: new Date().getFullYear(), assets };

// Az útvonal '/'-re végződik → <útvonal>/index.html; különben a megadott fájl.
const pages = {
  '/': homePage(ctx),
  ...Object.fromEntries(services.map((s) => [serviceUrl(s), servicePage(ctx, s)])),
  '/adatkezeles/': privacyPage(ctx),
  '/impresszum/': imprintPage(ctx),
  '/koszonjuk/': thanksPage(ctx),
  '/uzenet-hiba/': sendErrorPage(ctx),
  '/404.html': notFoundPage(ctx),
};
// A keresőknek szánt oldalak (ezek kerülnek az oldaltérképbe).
const indexable = ['/', ...services.map(serviceUrl), '/adatkezeles/', '/impresszum/'];

if (!prod) {
  pages['/email-elonezet/'] = emailPreviewPage(ctx);
  Object.assign(pages, emailPreviewFiles());
}

for (const [route, content] of Object.entries(pages)) {
  await write(route.endsWith('/') ? `${route}index.html` : route, content);
}

// --- 4) Keresőknek: oldaltérkép és robots.txt -------------------------------------
const today = new Date().toISOString().slice(0, 10);
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${baseUrl}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
);
await write(
  'robots.txt',
  prod
    ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    : `# Előnézeti változat – a keresők elől rejtve.\nUser-agent: *\nDisallow: /\n`,
);

// --- 5) Ikonok, webalkalmazás-leíró -------------------------------------------------
await write('favicon.svg', iconSvg({ rounded: true }));
await write(
  'site.webmanifest',
  JSON.stringify(
    {
      name: site.name,
      short_name: site.shortName,
      description: `${site.name} – ${site.tagline}`,
      lang: 'hu',
      start_url: '/',
      display: 'browser',
      background_color: '#1b1d1f',
      theme_color: '#1b1d1f',
      icons: [
        { src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/assets/img/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ),
);

// --- 6) Cloudflare Pages: fejlécek és útvonalak -------------------------------------
// Tartalombiztonsági szabály (CSP): csak a saját fájljaink tölthetők be. A <head>-ben lévő
// egyetlen beágyazott szkriptet a lenyomata alapján engedélyezzük.
// A beágyazott stílus csak az előnézetben engedélyezett (az e-mail-előnézet miatt).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${sha(INLINE_BOOT, 'base64')}'`,
  `style-src 'self'${prod ? '' : " 'unsafe-inline'"}`,
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

await write(
  '_headers',
  `# Készítette: scripts/build.mjs – ne szerkessze kézzel.
/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
${prod ? '' : '  X-Robots-Tag: noindex, nofollow\n'}
/assets/build/*
  Cache-Control: public, max-age=31536000, immutable

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/assets/img/*
  Cache-Control: public, max-age=604800

/kepek/*
  Cache-Control: public, max-age=2592000
`,
);
// A függvény csak az /api/ útvonalakon fut; minden más statikus fájl (ingyenes, korlátlan).
await write('_routes.json', `${JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }, null, 2)}\n`);

// --- 7) Összefoglaló ----------------------------------------------------------------
const kb = (n) => `${(Buffer.byteLength(n) / 1024).toFixed(1)} kB`;
log(`\n✔ ${prod ? 'ÉLES' : 'Előnézeti'} változat elkészült → dist/   (${baseUrl})`);
log(`   ${Object.keys(pages).length} oldal · stíluslap ${kb(css)} · szkript ${kb(js)}`);
for (const route of Object.keys(pages)) log(`   ${route}`);

if (!prod) {
  if (missing.length) {
    log('\n⚠ Élesítés előtt még kitöltendő a site.config.mjs-ben:');
    for (const m of missing) log(`   – ${m}`);
  }
  const open = openQuestions();
  if (open.length) {
    log('\n? Az ügyféllel még egyeztetendő:');
    for (const q of open) log(`   – ${q}`);
  }
  log('');
}
