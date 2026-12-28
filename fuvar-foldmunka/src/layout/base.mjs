// Az összes oldal közös váza: <head>, fejléc, lábléc, hívássáv.
import { site } from '../../site.config.mjs';
import { html, esc } from '../lib/html.mjs';
import { icon, facebookIcon, picto, logoMark } from '../lib/icons.mjs';
import { ld } from '../lib/seo.mjs';
import { services, serviceUrl } from '../data/services.mjs';

// Ez a rövid szkript még a megjelenítés előtt jelzi a stíluslapnak, hogy van JavaScript
// (a görgetésre megjelenő elemek csak ekkor indulnak rejtve). A CSP a lenyomatát engedélyezi.
// Ha a fő szkript 3,5 másodpercen belül nem indul el (pl. megszakadt a letöltés), visszavált,
// hogy semmi se maradjon rejtve.
export const INLINE_BOOT = `(function(d){d.className='js';setTimeout(function(){if(!window.__nvReady)d.className='no-js'},3500)})(document.documentElement)`;

const tel = `tel:${site.phone.href}`;

export function brand({ markSize = 44 } = {}) {
  return html`<a class="brand" href="/" aria-label="${esc(site.name)} – kezdőlap">
      ${logoMark({ size: markSize })}
      <span class="brand-text"><span class="brand-name">${esc(site.shortName)}</span><span class="brand-tag">${esc(site.tagline)}</span></span>
    </a>`;
}

function header(current) {
  const sub = services.map(
    (s) => html`<li><a class="nav-sub-link" href="${serviceUrl(s)}"${current === s.id ? ' aria-current="page"' : ''}>
            <span class="nav-sub-icon">${picto(s.picto, { size: 30 })}</span>
            <span><strong>${esc(s.name)}</strong><small>${esc(s.tags.slice(0, 2).join(', '))}</small></span>
          </a></li>`,
  );
  const link = (href, label) => `<li><a class="nav-link" href="${href}">${label}</a></li>`;
  return html`<header class="site-header" data-header>
  <div class="header-inner">
    ${brand({ markSize: 40 })}
    <nav class="nav" id="fo-menu" aria-label="Fő navigáció">
      <ul class="nav-list">
        <li class="nav-item has-sub" data-submenu>
          <button class="nav-link nav-sub-toggle${services.some((s) => s.id === current) ? ' is-current' : ''}" type="button" aria-expanded="false" aria-controls="almenu-szolgaltatasok">Szolgáltatások ${icon('chevron-down', { size: 16 })}</button>
          <div class="nav-sub" id="almenu-szolgaltatasok">
            <ul>${sub}</ul>
          </div>
        </li>
        ${link('/#geppark', 'Géppark')}
        ${link('/#munkaink', 'Munkáink')}
        ${link('/#rolunk', 'Rólunk')}
        ${link('/#kapcsolat', 'Kapcsolat')}
      </ul>
      <div class="nav-extra">
        <a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')} Hívás: ${site.phone.display}</a>
        <a class="nav-extra-mail" href="mailto:${site.email}">${icon('mail', { size: 18 })} ${site.email}</a>
      </div>
    </nav>
    <a class="btn btn-primary header-call" href="${tel}" aria-label="Hívás: ${site.phone.display}">${icon('phone', { size: 18 })} <span>${site.phone.display}</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="fo-menu" aria-label="Menü megnyitása">
      <span class="menu-bars" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    <span class="header-progress" aria-hidden="true"></span>
  </div>
</header>`;
}

function footer(ctx) {
  return html`<footer class="site-footer">
  <div class="hazard" aria-hidden="true"></div>
  <div class="container footer-grid">
    <div class="footer-brand">
      ${brand({ markSize: 48 })}
      <p>Gépi földmunka, bontás, fuvarozás, daruzás és rakodás saját gépparkkal. Tapolcai székhellyel, Veszprém, Zala és Somogy megyében.</p>
    </div>
    <nav class="footer-col" aria-label="Szolgáltatások">
      <h2 class="footer-title">Szolgáltatások</h2>
      <ul>${services.map((s) => `<li><a href="${serviceUrl(s)}">${esc(s.name)}</a></li>`)}</ul>
    </nav>
    <nav class="footer-col" aria-label="Az oldal részei">
      <h2 class="footer-title">Az oldalról</h2>
      <ul>
        <li><a href="/#geppark">Géppark</a></li>
        <li><a href="/#munkaink">Munkáink</a></li>
        <li><a href="/#rolunk">Rólunk</a></li>
        <li><a href="/#terulet">Hol dolgozunk?</a></li>
        <li><a href="/#kapcsolat">Ajánlatkérés</a></li>
      </ul>
    </nav>
    <div class="footer-col">
      <h2 class="footer-title">Elérhetőség</h2>
      <ul class="footer-contact">
        <li><a href="${tel}">${icon('phone', { size: 18 })} ${site.phone.display}</a></li>
        <li><a href="mailto:${site.email}">${icon('mail', { size: 18 })} ${site.email}</a></li>
        <li><a href="${esc(site.facebook)}" target="_blank" rel="noopener noreferrer">${facebookIcon(18)} Facebook-oldalunk</a></li>
        <li><span>${icon('pin', { size: 18 })} Székhely: ${esc(site.city)}</span></li>
      </ul>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>© ${ctx.year} ${esc(site.name)}</p>
    <ul class="footer-legal">
      <li><a href="/adatkezeles/">Adatkezelési tájékoztató</a></li>
      <li><a href="/impresszum/">Impresszum</a></li>
      ${ctx.prod ? '' : '<li><a href="/email-elonezet/">E-mail-előnézet (csak a tesztváltozatban)</a></li>'}
    </ul>
  </div>
</footer>`;
}

const callBar = html`<a class="call-bar" href="${tel}" data-callbar>${icon('phone', { size: 22 })} <span>Hívás: ${site.phone.display}</span></a>`;
const toTop = html`<a class="to-top" href="#top" data-totop aria-label="Vissza az oldal tetejére">${icon('arrow-up', { size: 20 })}</a>`;

export const lightbox = html`<dialog class="lightbox" id="kepnezegeto" aria-label="Képnézegető">
  <div class="lb-top">
    <p class="lb-count" data-lb-count></p>
    <button class="lb-btn lb-close" type="button" data-lb-close aria-label="Képnézegető bezárása">${icon('close', { size: 24 })}</button>
  </div>
  <div class="lb-stage" data-lb-stage>
    <button class="lb-btn lb-nav lb-prev" type="button" data-lb-prev aria-label="Előző kép">${icon('chevron-left', { size: 28 })}</button>
    <img class="lb-img" data-lb-img alt="">
    <button class="lb-btn lb-nav lb-next" type="button" data-lb-next aria-label="Következő kép">${icon('chevron-right', { size: 28 })}</button>
    <div class="lb-spinner" aria-hidden="true"></div>
  </div>
  <p class="lb-caption" aria-live="polite"><span class="lb-cat" data-lb-cat></span><span data-lb-title></span></p>
</dialog>`;

/**
 * Egy teljes HTML-oldal.
 *   path:        az oldal útvonala, pl. '/' vagy '/fuvarozas/'
 *   current:     az aktív szolgáltatás azonosítója (menükiemeléshez)
 *   preloadImg:  { href, srcset, sizes } – a nyitókép előtöltése (gyorsabb megjelenés)
 *   jsonLd:      schema.org objektumok tömbje
 *   noindex:     jogi segédoldalaknál, 404-nél
 */
export function page(ctx, { title, description, path, body, current = '', preloadImg, jsonLd = [], noindex = false, bodyClass = '', ogImage, withLightbox = false }) {
  const url = `${ctx.baseUrl}${path}`;
  const og = `${ctx.baseUrl}${ogImage || '/assets/img/og-kep.jpg'}`;
  const robots = !ctx.prod || noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
  return html`<!doctype html>
<html lang="hu" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#1b1d1f">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="hu_HU">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)} – ${esc(site.tagline)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/big-shoulders.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
${preloadImg ? `<link rel="preload" as="image" href="${preloadImg.href}"${preloadImg.srcset ? ` imagesrcset="${preloadImg.srcset}" imagesizes="${preloadImg.sizes}"` : ''} fetchpriority="high">` : ''}
<link rel="stylesheet" href="${ctx.assets.css}">
<script>${INLINE_BOOT}</script>
<script src="${ctx.assets.js}" defer></script>
${jsonLd.map(ld).join('\n')}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}${current ? ` data-service="${current}"` : ''} id="top">
<a class="skip-link" href="#tartalom">Ugrás a tartalomra</a>
${header(current)}
<main id="tartalom">
${body}
</main>
${footer(ctx)}
${callBar}
${toTop}
${withLightbox ? lightbox : ''}
</body>
</html>
`;
}
