// Kezdőlap
import { site } from '../../site.config.mjs';
import { html, esc, huList } from '../lib/html.mjs';
import { icon, picto, logoSeal } from '../lib/icons.mjs';
import { businessLd, websiteLd } from '../lib/seo.mjs';
import { page } from '../layout/base.mjs';
import { photoImg, photoPreload, gallery, machineList, areaBlock, contactSection, serviceCard, kicker, tel, visiblePhotos } from '../layout/parts.mjs';
import { photoByNo } from '../data/photos.mjs';
import { services, serviceUrl } from '../data/services.mjs';
import { machines } from '../data/machines.mjs';

const HERO_SIZES = '100vw';
const countyNames = huList(site.counties.map((c) => c.name.replace(' megye', '')));

function hero() {
  const p = photoByNo(22);
  return html`<section class="hero" aria-labelledby="hero-cim">
  <div class="hero-media">${photoImg(p, { sizes: HERO_SIZES, eager: true, alt: 'Kék darus-billencs teherautónk munka közben' })}</div>
  <div class="container hero-content">
    <p class="hero-chip">${icon('pin', { size: 16 })} ${esc(site.city)} · ${countyNames} megye</p>
    <h1 id="hero-cim"><span class="line"><span>Gépi földmunka</span></span> <span class="line"><span>és fuvarozás</span></span> <em class="line"><span>Tapolcán és környékén</span></em></h1>
    <div class="hero-bottom">
      <div class="hero-copy">
        <p class="hero-lead">Árokásás, tereprendezés, bontás, billencs fuvar és darus rakodás saját gépekkel. Földmunka, szállítás és rakodás egy kézben.</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="${tel}">${icon('phone')} Hívjon: ${site.phone.display}</a>
          <a class="btn btn-ghost btn-lg" href="#ajanlatkeres">Ajánlatot kérek ${icon('arrow-right')}</a>
        </div>
      </div>
      <nav class="hero-links" aria-label="Szolgáltatásaink">
        <p class="hero-links-title">Szolgáltatásaink</p>
        <ul role="list">
          ${services.map((s) => html`<li><a href="${serviceUrl(s)}"><span class="hero-link-ico">${picto(s.picto, { size: 28 })}</span>${esc(s.name)}${icon('arrow-up-right', { size: 20 })}</a></li>`)}
        </ul>
      </nav>
    </div>
  </div>
</section>`;
}

function facts() {
  const items = [
    { n: String(machines.length), unit: 'gép', label: 'Saját géppark' },
    { n: '7', unit: 'tonna', label: 'Szállítási kapacitás' },
    { n: String(site.counties.length), unit: 'megye', label: 'Szolgáltatási terület' },
    { n: String(site.foundingYear), unit: 'óta', label: 'Önálló vállalkozás', still: true },
  ];
  return html`<section class="facts" aria-label="Vállalkozásunk számokban">
  <dl class="container facts-grid">
    ${items.map(
      (f) => html`<div class="fact">
      <dt>${f.label}</dt>
      <dd><span class="fact-n"${f.still ? '' : ' data-count'}>${f.n}</span><span class="fact-unit">${f.unit}</span></dd>
    </div>`,
    )}
  </dl>
</section>`;
}

function servicesSection() {
  return html`<section class="section" id="szolgaltatasok" aria-labelledby="szolg-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Szolgáltatások')}
      <h2 id="szolg-cim">Földmunka, bontás, fuvarozás és daruzás <span class="hl">egy kézben</span></h2>
      <p class="lead">A kisebb udvari munkáktól az építkezések anyagmozgatásáig: a feladathoz illő géppel érkezünk.</p>
    </header>
    <div class="svc-grid">
      ${services.map((s) => serviceCard(s))}
    </div>
  </div>
</section>`;
}

function fleet() {
  return html`<section class="section section-dark fleet" id="geppark" aria-labelledby="geppark-cim">
  <div class="container fleet-grid">
    <div class="fleet-intro">
      <header class="section-head section-head--stack" data-reveal>
        ${kicker('Géppark')}
        <h2 id="geppark-cim">Öt saját gép, <span class="hl">sokféle feladatra</span></h2>
        <p class="lead">Két billencs jármű, egy rakodógép és két minikotró: a munkához mindig a megfelelő méretű gépet visszük.</p>
      </header>
      <figure class="fleet-photo" data-reveal="img">
        ${photoImg(photoByNo(34), { sizes: '(min-width: 1000px) 540px, 100vw' })}
        <figcaption>Saját gépeink, közös munkában.</figcaption>
      </figure>
    </div>
    <div class="fleet-list">
      ${machineList()}
      <p class="fleet-note" data-reveal>A jármű tömege és a szállítható rakomány tömege két külön adat.</p>
    </div>
  </div>
</section>`;
}

function gallerySection() {
  return html`<section class="section" id="munkaink" aria-labelledby="munkaink-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Munkáink')}
      <h2 id="munkaink-cim">Munkáink képekben</h2>
      <p class="lead">Valódi gépek, valódi feladatok: pillanatok a mindennapi munkából. Kattintson egy képre a nagyításhoz.</p>
    </header>
    ${gallery({ label: 'Munkafotók a földmunkáról, fuvarozásról és rakodásról' })}
  </div>
</section>`;
}

function about() {
  return html`<section class="section section-card" id="rolunk" aria-labelledby="rolunk-cim">
  <div class="container about-grid">
    <div class="about-media">
      <div class="about-frame" data-reveal="img">${photoImg(photoByNo(31), { sizes: '(min-width: 1000px) 580px, 100vw', cls: 'about-img' })}</div>
      <div class="about-seal">${logoSeal({ size: 152, uid: 'rolunk' })}</div>
    </div>
    <div class="about-copy" data-reveal>
      ${kicker('Rólunk')}
      <h2 id="rolunk-cim">Tapolcai vállalkozás, <span class="hl">saját gépparkkal</span></h2>
      <p class="lead">Vállalkozásunk ${site.foundingYear}-ben alakult Tapolcán. Fuvarozással és gépi földmunkával foglalkozunk ${countyNames} megyében.</p>
      <p>A különböző méretű gépeknek köszönhetően a földmunkát, a bontást, a rakodást és a szállítást a feladathoz tudjuk igazítani – így egyetlen hívással mind megoldható.</p>
      <ul class="checks" role="list">
        <li>${icon('check', { size: 18 })} Saját géppark, öt géppel</li>
        <li>${icon('check', { size: 18 })} Földmunka, bontás, fuvar és rakodás egy kézben</li>
        <li>${icon('check', { size: 18 })} Kompakt gépek a szűkebb helyekre is</li>
      </ul>
      <a class="link-arrow" href="#geppark">Ismerje meg a gépparkot ${icon('arrow-right', { size: 18 })}</a>
    </div>
  </div>
</section>`;
}

function steps() {
  const list = [
    { t: 'Hívás', d: 'Hívjon telefonon, vagy küldjön ajánlatkérést – mondja el röviden, mire van szüksége.' },
    { t: 'Egyeztetés', d: 'Megbeszéljük a címet, a feladatot, a mennyiséget és az időpontot. Néhány helyszíni fotó és a bejárat szélessége segít a megfelelő gép kiválasztásában.' },
    { t: 'Ajánlat', d: 'Az egyeztetés alapján árajánlatot adunk a munkára.' },
    { t: 'Munkavégzés', d: 'A megbeszélt időpontban saját gépeinkkel elvégezzük a munkát.' },
  ];
  return html`<section class="section" id="hogyan" aria-labelledby="hogyan-cim">
  <div class="container">
    <header class="section-head" data-reveal>
      ${kicker('Így dolgozunk')}
      <h2 id="hogyan-cim">Hogyan dolgozunk?</h2>
      <p class="lead">Négy egyszerű lépés az első hívástól az elvégzett munkáig.</p>
    </header>
    <ol class="steps" role="list">
      ${list.map(
        (s, i) => html`<li class="step" data-reveal>
        <span class="step-n" aria-hidden="true">${i + 1}. lépés</span>
        <h3>${s.t}</h3>
        <p>${s.d}</p>
      </li>`,
      )}
    </ol>
  </div>
</section>`;
}

function area() {
  return html`<section class="section section-card" id="terulet" aria-labelledby="terulet-cim">
  <div class="container area-grid">
    <header class="section-head section-head--stack" data-reveal>
      ${kicker('Szolgáltatási terület')}
      <h2 id="terulet-cim">Hol vállalunk munkát?</h2>
      <p class="lead">Tapolcai székhellyel <strong>${countyNames} megyében</strong> vállalunk gépi földmunkát, bontást, fuvarozást és daruzást.</p>
      <p class="area-note">Nem találja a települését? Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszíneken is vállalunk munkát. <a href="${tel}">Hívjon: ${site.phone.display}</a></p>
    </header>
    ${areaBlock()}
  </div>
</section>`;
}

export function homePage(ctx) {
  const heroPhoto = photoByNo(22);
  const body = [hero(), facts(), servicesSection(), fleet(), gallerySection(), about(), steps(), area(), contactSection()].join('\n');
  return page(ctx, {
    title: 'Gépi földmunka és fuvarozás Tapolca | Németh Viktor E.V.',
    description: `Gépi földmunka, bontás, billencs fuvarozás és darus rakodás saját gépparkkal Tapolcán, ${countyNames} megyében. Hívjon: ${site.phone.display}.`,
    path: '/',
    body,
    bodyClass: 'is-home',
    preloadImg: photoPreload(heroPhoto, HERO_SIZES),
    jsonLd: [businessLd(ctx.baseUrl), websiteLd(ctx.baseUrl)],
    withLightbox: true,
  });
}

export const homePhotoCount = visiblePhotos.length;
