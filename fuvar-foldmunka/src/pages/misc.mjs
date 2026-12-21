// Segédoldalak: 404, űrlap utáni köszönő- és hibaoldal, valamint az e-mailek előnézete.
import { site, mailFrom } from '../../site.config.mjs';
import { html, esc } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { page } from '../layout/base.mjs';
import { services, serviceUrl } from '../data/services.mjs';
import { customerEmail, ownerEmail } from '../email/templates.mjs';
import { sampleInquiry } from '../email/inquiry.mjs';

const tel = `tel:${site.phone.href}`;

/** Rövid, egyképernyős üzenetoldal (404, köszönjük, hiba). */
function notice(ctx, { title, description, path, badge, h1, lead, actions, extra = '' }) {
  const body = html`<section class="notice" aria-labelledby="oldal-cim">
  <div class="container notice-inner">
    <p class="notice-badge" aria-hidden="true">${badge}</p>
    <h1 id="oldal-cim">${h1}</h1>
    <p class="hero-lead">${lead}</p>
    <div class="hero-actions">${actions}</div>
    ${extra}
  </div>
</section>`;
  return page(ctx, { title, description, path, body, noindex: true, bodyClass: 'is-notice' });
}

const callBtn = `<a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')} Hívás: ${site.phone.display}</a>`;
const homeBtn = `<a class="btn btn-ghost btn-lg" href="/">Vissza a kezdőlapra ${icon('arrow-right')}</a>`;

export function notFoundPage(ctx) {
  return notice(ctx, {
    title: `Az oldal nem található | ${site.name}`,
    description: 'A keresett oldal nem található.',
    path: '/404.html',
    badge: '404',
    h1: 'Ez az oldal nem található',
    lead: 'Lehet, hogy a cím megváltozott, vagy elírás került bele. A kezdőlapról minden elérhető.',
    actions: `<a class="btn btn-primary btn-lg" href="/">Vissza a kezdőlapra ${icon('arrow-right')}</a><a class="btn btn-ghost btn-lg" href="${tel}">${icon('phone')} ${site.phone.display}</a>`,
    extra: html`<ul class="notice-links" role="list">${services.map((s) => `<li><a href="${serviceUrl(s)}">${esc(s.name)}</a></li>`)}<li><a href="/#kapcsolat">Kapcsolat</a></li></ul>`,
  });
}

// Az űrlap JavaScript nélkül ide irányít át a küldés után.
export function thanksPage(ctx) {
  return notice(ctx, {
    title: `Köszönjük megkeresését! | ${site.name}`,
    description: 'Megkaptuk az ajánlatkérését, hamarosan jelentkezünk.',
    path: '/koszonjuk/',
    badge: icon('check', { size: 44 }),
    h1: 'Köszönjük, megkaptuk az üzenetét!',
    lead: 'Hamarosan felvesszük Önnel a kapcsolatot. A megadott e-mail-címre visszaigazolást küldtünk – ha nem találja, nézze meg a levélszemét mappát is.',
    actions: `${homeBtn.replace('btn-ghost', 'btn-primary')}<a class="btn btn-ghost btn-lg" href="${tel}">${icon('phone')} Sürgős? ${site.phone.display}</a>`,
  });
}

export function sendErrorPage(ctx) {
  return notice(ctx, {
    title: `Az üzenetet nem sikerült elküldeni | ${site.name}`,
    description: 'Az ajánlatkérést most nem sikerült elküldeni.',
    path: '/uzenet-hiba/',
    badge: icon('alert', { size: 44 }),
    h1: 'Az üzenetet most nem sikerült elküldeni',
    lead: `Elnézést kérünk a kellemetlenségért. Kérjük, próbálja meg újra, vagy keressen minket telefonon, illetve e-mailben: ${site.email}.`,
    actions: `${callBtn}<a class="btn btn-ghost btn-lg" href="/#ajanlatkeres">Újrapróbálom ${icon('arrow-right')}</a>`,
  });
}

// ---------------------------------------------------------------------------
// E-mail-előnézet: a két levél pontosan azzal a sablonnal készül, amelyet az éles
// küldés használ (src/email/templates.mjs), egy mintaajánlatkéréssel kitöltve.
// Ez az oldal csak az előnézeti változatba kerül bele, az élesbe nem.
// ---------------------------------------------------------------------------
const RECEIVED = new Date('2027-03-02T09:14:00Z');
const previewHtml = (mail) => mail.html.replace('<head>', '<head>\n<base target="_blank">\n<meta name="robots" content="noindex, nofollow">');

export function emailPreviewFiles() {
  const customer = customerEmail(sampleInquiry, { baseUrl: '' });
  const owner = ownerEmail(sampleInquiry, { baseUrl: '', receivedAt: RECEIVED });
  return {
    '/email-elonezet/koszono-level/': previewHtml(customer),
    '/email-elonezet/ertesites/': previewHtml(owner),
  };
}

export function emailPreviewPage(ctx) {
  const customer = customerEmail(sampleInquiry, { baseUrl: '' });
  const owner = ownerEmail(sampleInquiry, { baseUrl: '', receivedAt: RECEIVED });
  const mails = [
    {
      id: 'koszono',
      n: 1,
      title: 'Köszönő levél az érdeklődőnek',
      text: 'Ezt kapja meg az, aki az űrlapon ajánlatot kért: visszaigazolás arról, hogy az üzenete megérkezett, a beküldött adatok összefoglalójával.',
      src: '/email-elonezet/koszono-level/',
      meta: [
        ['Feladó', mailFrom],
        ['Címzett', `${sampleInquiry.nev} <${sampleInquiry.email}>`],
        ['Tárgy', customer.subject],
        ['Válaszcím', site.email],
      ],
    },
    {
      id: 'ertesites',
      n: 2,
      title: 'Értesítés a vállalkozásnak',
      text: 'Ezt kapja meg Ön minden új ajánlatkérésről. A „Válasz” gombbal közvetlenül az érdeklődőnek írhat, a telefonszámra koppintva pedig azonnal hívhatja.',
      src: '/email-elonezet/ertesites/',
      meta: [
        ['Feladó', mailFrom],
        ['Címzett', site.mail.ownerTo],
        ['Tárgy', owner.subject],
        ['Válaszcím', `${sampleInquiry.nev} <${sampleInquiry.email}>`],
      ],
    },
  ];

  const body = html`<section class="page-hero page-hero--plain" aria-labelledby="oldal-cim">
  <div class="container">
    <p class="eyebrow">Előnézet · csak a tesztváltozatban látható</p>
    <h1 id="oldal-cim">Így néznek ki az <em>e-mailek</em></h1>
    <p class="hero-lead">Az ajánlatkérő űrlap elküldésekor két levél megy ki: egy köszönő visszaigazolás az érdeklődőnek, és egy értesítés a vállalkozásnak. Mindkettő a weboldal arculatát követi.</p>
  </div>
</section>

<section class="section mail-section" aria-label="Az e-mailek előnézete">
  <div class="container">
    <ol class="mail-flow" role="list">
      <li><span class="flow-n" aria-hidden="true">1</span><div><strong>Ajánlatkérés az űrlapon</strong><span>Az érdeklődő kitölti és elküldi.</span></div></li>
      <li><span class="flow-n" aria-hidden="true">2</span><div><strong>Köszönő levél</strong><span>Az érdeklődő azonnal visszaigazolást kap.</span></div></li>
      <li><span class="flow-n" aria-hidden="true">3</span><div><strong>Értesítés</strong><span>Ön megkapja az ajánlatkérés adatait.</span></div></li>
    </ol>

    ${mails.map(
      (m) => html`<article class="mail" id="${m.id}" aria-labelledby="${m.id}-cim">
      <header class="mail-head">
        <div>
          <p class="eyebrow">${m.n}. levél</p>
          <h2 id="${m.id}-cim">${m.title}</h2>
          <p class="lead">${m.text}</p>
        </div>
        <dl class="mail-meta">
          ${m.meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)}
        </dl>
      </header>
      <div class="mail-frames">
        <figure class="mail-frame mail-frame--desktop">
          <figcaption>Számítógépen</figcaption>
          <div class="mail-window"><iframe src="${m.src}" title="${esc(m.title)} – nézet számítógépen" loading="lazy" data-mail-frame></iframe></div>
        </figure>
        <figure class="mail-frame mail-frame--phone">
          <figcaption>Telefonon</figcaption>
          <div class="mail-window"><iframe src="${m.src}" title="${esc(m.title)} – nézet telefonon" loading="lazy" data-mail-frame></iframe></div>
        </figure>
      </div>
      <p class="mail-open"><a class="link-arrow" href="${m.src}" target="_blank" rel="noopener">Megnyitás külön lapon ${icon('arrow-right', { size: 18 })}</a></p>
    </article>`,
    )}

    <p class="mail-note">A minta kitalált adatokkal készült. A levelek feladója a saját domain lesz (${esc(mailFrom)}); éles küldés a domain és a Resend-fiók beállítása után indul.</p>
  </div>
</section>`;

  return page(ctx, {
    title: `E-mail-előnézet | ${site.name}`,
    description: 'Az ajánlatkérő űrlap köszönő és értesítő levelének előnézete.',
    path: '/email-elonezet/',
    body,
    noindex: true,
  });
}
