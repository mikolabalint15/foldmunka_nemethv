// A szolgáltatás-aloldalak közös sablonja (Gépi földmunka, Fuvarozás, Daruzás és rakodás, Bontási munkák).
import { site } from '../../site.config.mjs';
import { html, esc, huList } from '../lib/html.mjs';
import { icon, picto } from '../lib/icons.mjs';
import { businessLd, serviceLd, breadcrumbLd, faqLd } from '../lib/seo.mjs';
import { page } from '../layout/base.mjs';
import { photoImg, photoPreload, gallery, machineList, ctaBand, serviceCard, kicker, tel, visiblePhotos, townsSentence } from '../layout/parts.mjs';
import { photoByNo } from '../data/photos.mjs';
import { services, serviceUrl } from '../data/services.mjs';
import { machineById } from '../data/machines.mjs';

const HERO_SIZES = '(min-width: 1000px) 560px, 100vw';
const countyNames = huList(site.counties.map((c) => c.name.replace(' megye', '')));

export function breadcrumb(items) {
  return html`<nav class="crumbs" aria-label="Morzsamenü">
      <ol role="list">${items.map((it, i) => (i < items.length - 1 ? `<li><a href="${it.path}">${esc(it.name)}</a></li>` : `<li aria-current="page">${esc(it.name)}</li>`))}</ol>
    </nav>`;
}

export function servicePage(ctx, s) {
  const crumbs = [
    { name: 'Kezdőlap', path: '/' },
    { name: s.name, path: serviceUrl(s) },
  ];
  const heroPhoto = photoByNo(s.heroPhoto);
  const list = visiblePhotos.filter((p) => p.cat === s.id);
  const others = services.filter((o) => o.id !== s.id);

  const body = html`<section class="page-hero" aria-labelledby="oldal-cim">
  <div class="container page-hero-grid">
    <div class="page-hero-copy">
      ${breadcrumb(crumbs)}
      <h1 id="oldal-cim">${esc(s.h1)} <em>${esc(s.h1Accent)}</em></h1>
      <p class="hero-lead">${esc(s.lead)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')} Hívjon: ${site.phone.display}</a>
        <a class="btn btn-ghost btn-lg" href="/#ajanlatkeres">Ajánlatot kérek ${icon('arrow-right')}</a>
      </div>
    </div>
    <div class="page-hero-media page-hero-media--${s.id}">
      ${photoImg(heroPhoto, { sizes: HERO_SIZES, eager: true })}
      <span class="page-hero-badge" aria-hidden="true">${picto(s.picto, { size: 64 })}</span>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="mit-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Mit vállalunk?')}
      <h2 id="mit-cim">${esc(s.offerTitle)}</h2>
    </header>
    <ul class="offers" role="list">
      ${s.offers.map(
        (o) => html`<li class="offer" data-reveal>
        <h3>${esc(o.name)}</h3>
        <p>${esc(o.text)}</p>
      </li>`,
      )}
    </ul>
  </div>
</section>

<section class="section section-dark" aria-labelledby="gepek-cim">
  <div class="container fleet-grid fleet-grid--even">
    <header class="section-head section-head--stack" data-reveal>
      ${kicker('Géppark')}
      <h2 id="gepek-cim">Milyen gépekkel <span class="hl">dolgozunk?</span></h2>
      <p class="lead">${esc(s.machinesText)}</p>
      <a class="link-arrow" href="/#geppark">A teljes géppark ${icon('arrow-right', { size: 18 })}</a>
    </header>
    <div class="fleet-list">${machineList(s.machines.map(machineById))}</div>
  </div>
</section>

<section class="section" aria-labelledby="kepek-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Munkáink')}
      <h2 id="kepek-cim">${esc(s.galleryTitle)}</h2>
      <p class="lead">Kattintson egy képre a nagyításhoz.</p>
    </header>
    ${gallery({ list, filters: false, label: s.galleryTitle })}
  </div>
</section>

<section class="section section-card" aria-labelledby="hol-cim">
  <div class="container split">
    <div data-reveal>
      ${kicker('Szolgáltatási terület')}
      <h2 id="hol-cim">${esc(s.name)}: hol vállaljuk?</h2>
      <p class="lead">Tapolcai székhellyel ${countyNames} megyében dolgozunk, többek között ${townsSentence()} környékén.</p>
      <p>Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszíneken is vállalunk munkát.</p>
      <a class="link-arrow" href="/#terulet">Szolgáltatási területünk ${icon('arrow-right', { size: 18 })}</a>
    </div>
    <div class="faq" data-reveal>
      <h2 class="h3">Gyakori kérdések</h2>
      ${s.faq.map(
        (f) => html`<details class="faq-item" name="gyik">
        <summary>${esc(f.q)} ${icon('chevron-down', { size: 20 })}</summary>
        <p>${esc(f.a)}</p>
      </details>`,
      )}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="tovabbi-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Szolgáltatások')}
      <h2 id="tovabbi-cim">További szolgáltatásaink</h2>
    </header>
    <div class="svc-grid svc-grid--three">
      ${others.map((o) => serviceCard(o))}
    </div>
  </div>
</section>

${ctaBand({ title: `${s.name}: kérjen ajánlatot` })}`;

  return page(ctx, {
    title: s.title,
    description: s.description,
    path: serviceUrl(s),
    body,
    current: s.id,
    preloadImg: photoPreload(heroPhoto, HERO_SIZES),
    jsonLd: [businessLd(ctx.baseUrl), serviceLd(ctx.baseUrl, s), breadcrumbLd(ctx.baseUrl, crumbs), faqLd(s.faq)],
    withLightbox: true,
  });
}
