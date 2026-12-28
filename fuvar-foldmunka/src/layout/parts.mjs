// Több oldalon is használt építőelemek: fotók, galéria, gépek, lépések, terület, ajánlatkérő űrlap.
import { site, allTowns } from '../../site.config.mjs';
import { html, esc, huList } from '../lib/html.mjs';
import { icon, facebookIcon, picto } from '../lib/icons.mjs';
import { photos, categories, photoByNo } from '../data/photos.mjs';
import { machines } from '../data/machines.mjs';
import { services, serviceUrl } from '../data/services.mjs';

const tel = `tel:${site.phone.href}`;

// --- Fotók -------------------------------------------------------------------
const DIR = '/kepek/munkak';
// Méretlépcső (a hosszabb oldal képpontban). A legnagyobb az eredeti fájl; a kisebbeket a
// tools/make-images.mjs készíti a w<méret>/ almappákba. A böngésző a kijelzőhöz illőt tölti le.
const FULL = 1800;
export const PHOTO_STEPS = [420, 640, 880, 1200, FULL];

/** A közzétehető fotók (a személyt mutatók csak hozzájárulással). */
export const visiblePhotos = photos.filter((p) => site.photos.showPersonPhotos || !p.person);

export const photoUrl = (p, long = FULL) => (long === FULL ? `${DIR}/${p.file}.webp` : `${DIR}/w${long}/${p.file}.webp`);
export const photoDims = (p, long = FULL) => {
  const short = Math.round(long * 0.75);
  return p.portrait ? { w: short, h: long } : { w: long, h: short };
};
const srcset = (p, max = FULL) =>
  PHOTO_STEPS.filter((long) => long <= max)
    .map((long) => `${photoUrl(p, long)} ${photoDims(p, long).w}w`)
    .join(', ');

// A 3× sűrűségű telefonkijelzőkön a fotóknál ~2× felbontás is tűéles, viszont feleakkora
// fájl: ezért ott a kép „kért” szélességét kétharmadára vesszük.
const PHONE_3X = '(min-resolution: 2.5dppx) and (max-width: 759px) 66vw, ';

/** Reszponzív kép: a böngésző a kijelzőhöz illő méretet tölti le. */
export function photoImg(p, { sizes, cls = '', eager = false, alt } = {}) {
  const d = photoDims(p, 880);
  sizes = PHONE_3X + sizes;
  return `<img${cls ? ` class="${cls}"` : ''} src="${photoUrl(p, 880)}" srcset="${srcset(p)}" sizes="${sizes}" alt="${esc(alt ?? p.alt)}" width="${d.w}" height="${d.h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
export const photoPreload = (p, sizes) => ({ href: photoUrl(p, 880), srcset: srcset(p), sizes: PHONE_3X + sizes });

// --- Kis felirat a szakaszcímek fölött (megnevezés, sorszám nélkül) -------------------
export const kicker = (label) => `<p class="kicker">${esc(label)}</p>`;

// --- Szolgáltatáskártya: felül a fotó (a teljes géppel), alatta a név, a leírás és a címkék -----
export function serviceCard(s) {
  return html`<article class="svc svc--${s.id}" data-reveal>
        <div class="svc-media">${photoImg(photoByNo(s.cardPhoto), { sizes: '(min-width: 1200px) 440px, (min-width: 640px) 70vw, 140vw' })}</div>
        <span class="svc-go" aria-hidden="true">${icon('arrow-up-right', { size: 22 })}</span>
        <div class="svc-body">
          <span class="svc-ico">${picto(s.picto, { size: 34 })}</span>
          <h3><a class="svc-link" href="${serviceUrl(s)}">${esc(s.name)}</a></h3>
          <p>${esc(s.cardText)}</p>
          <ul class="tags" role="list">${s.tags.map((t) => `<li>${esc(t)}</li>`)}</ul>
        </div>
      </article>`;
}

// --- Galéria -------------------------------------------------------------------
// A rács első képe nagyobb (2×2 hely), ezért nagyobb felbontást kér.
// (Ugyanez a két érték szerepel a src/scripts/site.js galéria-részében is.)
const GALLERY_SIZES = {
  feature: '(min-resolution: 2.5dppx) and (max-width: 759px) 66vw, (min-width: 1320px) 820px, (min-width: 760px) 66vw, 100vw',
  cell: '(min-resolution: 2.5dppx) and (max-width: 759px) 32vw, (min-width: 1320px) 400px, (min-width: 760px) 33vw, 50vw',
};

function galleryItem(p, i) {
  const first = i === 0;
  const d = photoDims(p, 640);
  const big = photoDims(p);
  return html`<li class="g-cell" data-cat="${p.cat}">
        <a class="g-item" href="${photoUrl(p)}" data-medium="${photoUrl(p, 1200)}" data-w="${big.w}" data-h="${big.h}" data-title="${esc(p.title)}" data-cat-label="${esc(categories[p.cat])}">
          <img src="${photoUrl(p, 640)}" srcset="${srcset(p, 1200)}" sizes="${first ? GALLERY_SIZES.feature : GALLERY_SIZES.cell}" alt="${esc(p.alt)}" width="${d.w}" height="${d.h}" loading="lazy" decoding="async">
          <span class="g-cap"><span class="g-cat">${esc(categories[p.cat])}</span><span class="g-title">${esc(p.title)}</span></span>
          <span class="g-zoom" aria-hidden="true">${icon('expand', { size: 18 })}</span>
        </a>
      </li>`;
}

/**
 * Fotórács nagyítható képekkel. A képek a HTML-ben vannak (a keresők is látják őket);
 * a szűrést, a „több kép” gombot és a nagyítót a JavaScript adja hozzá.
 */
export function gallery({ list = visiblePhotos, filters = true, initial = 6, label = 'Munkafotók' } = {}) {
  const count = (cat) => list.filter((p) => p.cat === cat).length;
  return html`<div class="gallery" data-gallery data-initial="${initial}">
      ${
        filters
          ? html`<div class="g-filters" role="group" aria-label="Munkafotók szűrése">
        <button class="chip is-active" type="button" data-filter="all" aria-pressed="true">Összes <span class="chip-count">${list.length}</span></button>
        ${Object.entries(categories).map(([id, name]) => `<button class="chip" type="button" data-filter="${id}" aria-pressed="false">${esc(name)} <span class="chip-count">${count(id)}</span></button>`)}
      </div>`
          : ''
      }
      <ul class="g-grid" role="list" aria-label="${esc(label)}">
      ${list.map(galleryItem)}
      </ul>
      <div class="g-more" data-gallery-more hidden>
        <p class="g-status" data-gallery-status aria-live="polite"></p>
        <button class="btn btn-outline" type="button" data-gallery-toggle aria-expanded="false">Összes kép megtekintése</button>
      </div>
    </div>`;
}

// --- Géppark -------------------------------------------------------------------
export function machineList(list = machines) {
  return html`<ul class="machines" role="list">
      ${list.map(
        (m) => html`<li class="machine" data-reveal>
        <span class="machine-icon">${picto(m.picto, { size: 40 })}</span>
        <div class="machine-main">
          <h3 class="machine-name">${esc(m.name)}</h3>
          <p class="machine-role">${esc(m.role)}</p>
        </div>
        <p class="machine-spec"><strong>${esc(m.weight)}</strong><span>${esc(m.weightLabel.replace(/^tonnás /, ''))}${m.payload ? ` · ${esc(m.payload)}` : ''}</span></p>
      </li>`,
      )}
    </ul>`;
}

// --- Szolgáltatási terület --------------------------------------------------------
export const townsSentence = () => huList(allTowns);

export function areaBlock() {
  return html`<ul class="area-list" role="list">
      ${site.counties.map(
        (c) => html`<li class="area-row" data-reveal>
        <h3 class="area-county">${esc(c.name)}</h3>
        <ul class="area-towns" role="list">${c.towns.map((t) => (t === site.city ? `<li class="is-home">${icon('pin', { size: 16 })} ${esc(t)}</li>` : `<li>${esc(t)}</li>`))}<li class="is-more">és a környező települések</li></ul>
      </li>`,
      )}
    </ul>`;
}

// --- Hívás-sáv a szakaszok között ---------------------------------------------------
export function ctaBand({ title = 'Beszéljük meg a következő munkát', text = 'Hívjon telefonon, vagy kérjen ajánlatot néhány sorban – hamarosan jelentkezünk.' } = {}) {
  return html`<section class="cta-band" aria-labelledby="cta-cim">
  <div class="container cta-inner" data-reveal>
    <div>
      <h2 id="cta-cim">${title}</h2>
      <p>${text}</p>
    </div>
    <div class="cta-actions">
      <a class="btn btn-dark btn-lg" href="${tel}">${icon('phone')} ${site.phone.display}</a>
      <a class="btn btn-ghost-dark btn-lg" href="/#ajanlatkeres">Ajánlatot kérek ${icon('arrow-right')}</a>
    </div>
  </div>
</section>`;
}

// --- Elérhetőségek + ajánlatkérő űrlap ----------------------------------------------
// A telefonszám megengedett karakterei (a böngésző beépített ellenőrzéséhez, JavaScript nélkül is).
const TEL_PATTERN = String.raw`[+0-9][0-9 \(\)\/.\-]{6,28}`;

/**
 * Az ajánlatkérő űrlap. A mezőket három helyen ellenőrizzük, ugyanazokkal a szabályokkal:
 *   1. a böngésző beépített ellenőrzése (required, minlength, pattern) – JavaScript nélkül is él,
 *   2. a saját, magyar nyelvű, gépelés közbeni ellenőrzés (src/scripts/site.js),
 *   3. a szerver (src/email/inquiry.mjs) – ezt nem lehet megkerülni.
 */
export function inquiryForm() {
  if (!site.form.enabled) return '';
  const field = (id, label, control, { hint = '', optional = false, count = 0, suggest = false } = {}) => html`<div class="field" data-field="${id}">
          <label for="f-${id}">${label}${optional ? ' <span class="field-opt">(nem kötelező)</span>' : ''}</label>
          ${control}
          ${hint || count ? `<div class="field-foot">${hint ? `<p class="field-hint" id="f-${id}-hint">${hint}</p>` : '<span></span>'}${count ? `<p class="field-count" data-count-for="${id}" aria-hidden="true">0 / ${count}</p>` : ''}</div>` : ''}
          ${suggest ? '<p class="field-suggest" data-suggest hidden></p>' : ''}
          <p class="field-error" id="f-${id}-error" hidden></p>
        </div>`;
  return html`<form class="form" id="ajanlatkeres" action="${site.form.endpoint}" method="post" data-inquiry-form>
        <h3 class="form-title">Ajánlatkérés</h3>
        <p class="form-lead">Írja meg néhány sorban, miben segíthetünk. Az üzenetről visszaigazolást küldünk e-mailben.</p>
        <div class="form-grid">
          ${field('nev', 'Név', '<input id="f-nev" name="nev" type="text" autocomplete="name" autocapitalize="words" spellcheck="false" required minlength="2" maxlength="80">')}
          ${field('telefon', 'Telefonszám', `<input id="f-telefon" name="telefon" type="tel" autocomplete="tel" inputmode="tel" required minlength="7" maxlength="30" pattern="${TEL_PATTERN}" title="Például: +36 30 123 4567" placeholder="+36 30 123 4567" aria-describedby="f-telefon-hint">`, { hint: 'Ezen a számon hívjuk vissza.' })}
          ${field('email', 'E-mail-cím', '<input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required maxlength="120" placeholder="nev@example.hu">', { suggest: true })}
          ${field(
            'szolgaltatas',
            'Miben segíthetünk?',
            html`<select id="f-szolgaltatas" name="szolgaltatas">
            <option value="">Válasszon…</option>
            ${services.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`)}
            <option value="tobb">Több szolgáltatás együtt</option>
            <option value="egyeb">Egyéb, még nem tudom</option>
          </select>`,
            { optional: true },
          )}
          ${field('helyszin', 'A munka helyszíne', '<input id="f-helyszin" name="helyszin" type="text" autocomplete="address-level2" minlength="2" maxlength="80" placeholder="Település">', { optional: true })}
          ${field('uzenet', 'Üzenet', '<textarea id="f-uzenet" name="uzenet" rows="5" required minlength="10" maxlength="2000" aria-describedby="f-uzenet-hint"></textarea>', { hint: 'Mi a feladat, mekkora a mennyiség, és mikorra lenne rá szükség?', count: 2000 })}
        </div>
        <div class="field field-check" data-field="adatkezeles">
          <label class="check"><input id="f-adatkezeles" name="adatkezeles" type="checkbox" value="igen" required> <span>Megismertem az <a href="/adatkezeles/" target="_blank" rel="noopener">Adatkezelési tájékoztatót</a>.</span></label>
          <p class="field-error" id="f-adatkezeles-error" hidden></p>
        </div>
        <div class="hp" aria-hidden="true"><label for="f-website">Ezt a mezőt hagyja üresen</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <button class="btn btn-primary btn-lg form-submit" type="submit"><span class="form-submit-label">Ajánlatkérés elküldése</span> ${icon('send', { size: 18 })}<span class="form-spinner" aria-hidden="true"></span></button>
        <p class="form-alert" role="alert" data-form-alert hidden></p>
        <div class="form-success" data-form-success hidden tabindex="-1">
          <span class="form-success-icon">${icon('check', { size: 30 })}</span>
          <h3>Köszönjük, megkaptuk az üzenetét!</h3>
          <p>Hamarosan felvesszük Önnel a kapcsolatot. A megadott e-mail-címre visszaigazolást küldtünk.</p>
          <p class="form-success-note">Sürgős esetben hívjon: <a href="${tel}">${site.phone.display}</a></p>
        </div>
      </form>`;
}

export function contactSection({ title = 'Kérjen ajánlatot', headingId = 'kapcsolat-cim' } = {}) {
  return html`<section class="section section-dark contact" id="kapcsolat" aria-labelledby="${headingId}">
  <div class="container contact-grid">
    <div class="contact-info" data-reveal>
      ${kicker('Kapcsolat')}
      <h2 id="${headingId}">${title}</h2>
      <p class="lead">Földmunka, bontás, fuvar vagy rakodás? Hívjon telefonon, vagy írja meg, miben segíthetünk.</p>
      <a class="contact-phone" href="${tel}">
        <small>${icon('phone', { size: 18 })} Telefon</small>
        <strong>${site.phone.display}</strong>
      </a>
      <ul class="contact-list" role="list">
        <li><a href="mailto:${site.email}"><span class="contact-ico">${icon('mail')}</span><span><small>E-mail</small>${site.email}</span>${icon('arrow-up-right', { size: 20 })}</a></li>
        <li><a href="${esc(site.facebook)}" target="_blank" rel="noopener noreferrer"><span class="contact-ico">${facebookIcon(22)}</span><span><small>Facebook</small>Kövessen minket Facebookon</span>${icon('arrow-up-right', { size: 20 })}</a></li>
        <li><span class="contact-static"><span class="contact-ico">${icon('pin')}</span><span><small>Székhely</small>${esc(site.city)}</span></span></li>
      </ul>
    </div>
    <div class="contact-form" data-reveal>
      ${inquiryForm()}
    </div>
  </div>
</section>`;
}

export { tel, picto };
