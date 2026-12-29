// A kész oldal (dist/) önellenőrzése:  npm run check
//
// Mit néz?
//   – minden belső hivatkozás, kép, stíluslap, szkript létező fájlra mutat (a #horgonyok is);
//   – minden oldalon van cím, leírás, canonical, pontosan egy H1, a képeken alt és méret;
//   – a keresőknek szóló adatok (JSON-LD) érvényesek, az oldaltérkép címei léteznek;
//   – nincs beágyazott stílus (a tartalombiztonsági szabály tiltaná);
//   – éles változatban nem maradt „kitöltendő” jelölés, és az oldalak indexelhetők.
import { readFile, readdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
if (!existsSync(dist)) {
  console.error('Nincs dist/ mappa – előbb futtassa: npm run build');
  process.exit(1);
}

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const files = await walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
const prod = !/Disallow: \/\s*$/m.test(robots);

/** Belső cím → fájl a dist-ben (vagy null). */
function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (clean === '') return 'same';
  let file = path.join(dist, clean);
  if (!file.startsWith(dist)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  return existsSync(file) ? file : null;
}

const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m ? m[1] : null;
};
const idsOf = new Map();
const pageIds = (file, html) => {
  if (!idsOf.has(file)) idsOf.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsOf.get(file);
};
const htmlCache = new Map();
const read = async (file) => {
  if (!htmlCache.has(file)) htmlCache.set(file, await readFile(file, 'utf8'));
  return htmlCache.get(file);
};

// A keresőknek szánt oldalak: amelyek az oldaltérképben szerepelnek.
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const listed = new Set(locs.map((loc) => new URL(loc).pathname));

let linkCount = 0;
let imageCount = 0;
for (const file of htmlFiles) {
  const rel = path.relative(dist, file).split(path.sep).join('/'); // Windowson is / az elválasztó
  const html = await read(file);
  const isEmail = /^email-elonezet\/(koszono-level|ertesites)\//.test(rel);

  // --- hivatkozások és fájlok -----------------------------------------------------
  const refs = [];
  for (const m of html.matchAll(/<(a|link|script|img|iframe|source)\b[^>]*>/g)) {
    const tag = m[0];
    for (const name of ['href', 'src']) {
      const v = attr(tag, name);
      if (v) refs.push(v);
    }
    for (const name of ['srcset', 'imagesrcset']) {
      const v = attr(tag, name);
      if (v) refs.push(...v.split(',').map((s) => s.trim().split(/\s+/)[0]));
    }
  }
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
    linkCount++;
    if (ref.startsWith('#')) {
      if (ref.length > 1 && !pageIds(file, html).has(ref.slice(1))) err(rel, `hiányzó horgony: ${ref}`);
      continue;
    }
    if (!ref.startsWith('/')) {
      err(rel, `nem gyökérhez viszonyított cím: ${ref}`);
      continue;
    }
    const target = resolve(ref);
    if (!target) {
      // Az /api/ útvonalat a Cloudflare-függvény szolgálja ki.
      if (!ref.startsWith('/api/')) err(rel, `nem létező cél: ${ref}`);
      continue;
    }
    const hash = ref.split('#')[1];
    if (hash && target !== 'same' && target.endsWith('.html') && !pageIds(target, await read(target)).has(hash)) err(rel, `hiányzó horgony: ${ref}`);
  }
  const action = /<form\b[^>]*\saction="([^"]+)"/.exec(html);
  if (action && !action[1].startsWith('/api/')) err(rel, `váratlan űrlapcím: ${action[1]}`);

  if (isEmail) continue; // az e-mailek önálló dokumentumok, rájuk más szabályok érvényesek

  // --- fejléc, keresőoptimalizálás ---------------------------------------------------
  if (!/<html lang="hu"/.test(html)) err(rel, 'hiányzik a lang="hu"');
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
  const robotsMeta = /<meta name="robots" content="([^"]*)"/.exec(html)?.[1] ?? '';
  const indexable = robotsMeta.startsWith('index');
  const forSearch = listed.has(`/${rel.replace(/index\.html$/, '')}`);
  if (!title) err(rel, 'hiányzik a <title>');
  if (!desc) err(rel, 'hiányzik a meta leírás');
  if (forSearch && title.length > 65) warn(rel, `hosszú cím (${title.length} karakter): a kereső levághatja`);
  if (forSearch && (desc.length < 70 || desc.length > 165)) warn(rel, `a meta leírás ${desc.length} karakter (ajánlott: 70–160)`);
  if (prod && forSearch && !indexable) err(rel, 'az oldaltérképben szerepel, de a keresők elől el van rejtve');
  if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) err(rel, 'hiányzik a canonical cím');
  if (!/<meta property="og:image" content="https:\/\/[^"]+"/.test(html)) err(rel, 'hiányzik a megosztási kép (og:image)');
  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) err(rel, `${h1} db H1 címsor van (pontosan 1 kell)`);
  if (prod && /kitöltendő/.test(html)) err(rel, '„kitöltendő” jelölés maradt az éles változatban');
  if (!prod && indexable) err(rel, 'előnézeti változatban indexelhető oldal');

  // --- képek ---------------------------------------------------------------------------
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    imageCount++;
    if (attr(tag, 'alt') === null) err(rel, `kép alt nélkül: ${attr(tag, 'src')}`);
    if (attr(tag, 'src') && (!attr(tag, 'width') || !attr(tag, 'height'))) err(rel, `kép méret nélkül (ugrálna a betöltéskor): ${attr(tag, 'src')}`);
  }

  // --- tartalombiztonság -----------------------------------------------------------------
  if (/\sstyle="/.test(html)) err(rel, 'beágyazott style="" attribútum (a CSP tiltja)');
  if (/<style\b/.test(html)) err(rel, 'beágyazott <style> elem (a CSP tiltja)');
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>/g)].length;
  if (inlineScripts !== 1) err(rel, `${inlineScripts} beágyazott szkript (pontosan 1 engedélyezett)`);

  // --- strukturált adatok ------------------------------------------------------------------
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      if (data['@context'] !== 'https://schema.org' || !data['@type']) err(rel, 'JSON-LD: hiányzó @context vagy @type');
    } catch (e) {
      err(rel, `JSON-LD nem érvényes JSON (${e.message})`);
    }
  }
}

// --- oldaltérkép ------------------------------------------------------------------------------
for (const loc of locs) {
  const p = new URL(loc).pathname;
  const target = resolve(p);
  if (!target) err('sitemap.xml', `nem létező oldal: ${loc}`);
  else if (/noindex/.test(/<meta name="robots" content="([^"]*)"/.exec(await read(target))?.[1] ?? '') && prod) err('sitemap.xml', `noindex oldal az oldaltérképben: ${loc}`);
}

// --- kötelező fájlok ----------------------------------------------------------------------------
for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', '_headers', '_routes.json', '404.html', 'assets/img/og-kep.jpg', 'assets/img/email-logo.png', 'assets/img/logo-512.png']) {
  if (!existsSync(path.join(dist, f))) err(f, 'hiányzik');
}
try {
  const manifest = JSON.parse(await readFile(path.join(dist, 'site.webmanifest'), 'utf8'));
  for (const icon of manifest.icons || []) if (!resolve(icon.src)) err('site.webmanifest', `hiányzó ikon: ${icon.src}`);
} catch (e) {
  err('site.webmanifest', `nem érvényes JSON (${e.message})`);
}
if (!prod && files.some((f) => f.includes(`${path.sep}email-elonezet${path.sep}`)) === false) warn('email-elonezet', 'az előnézeti változatból hiányzik az e-mail-előnézet');
if (prod && existsSync(path.join(dist, 'email-elonezet'))) err('email-elonezet', 'az éles változatba nem kerülhet be');

// --- eredmény ---------------------------------------------------------------------------------------
console.log(`\n${prod ? 'ÉLES' : 'Előnézeti'} változat – ${htmlFiles.length} HTML-fájl, ${linkCount} belső hivatkozás, ${imageCount} kép, ${locs.length} cím az oldaltérképben.`);
if (warnings.length) {
  console.log(`\n⚠ ${warnings.length} figyelmeztetés:`);
  for (const w of warnings) console.log(`   – ${w}`);
}
if (errors.length) {
  console.error(`\n✖ ${errors.length} hiba:`);
  for (const e of errors) console.error(`   – ${e}`);
  console.error('');
  process.exit(1);
}
console.log('\n✔ Minden ellenőrzés rendben.\n');
