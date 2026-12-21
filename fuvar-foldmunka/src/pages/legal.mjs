// Jogi oldalak: Impresszum és Adatkezelési tájékoztató.
// A vállalkozás adatai a site.config.mjs-ből jönnek; ami ott még üres, annak a helyén
// az előnézetben sárga „kitöltendő” jelölés áll.
//
// A szövegek az árajánlat 6. és 7. fejezetét követik. Nem helyettesítik az egyedi
// ügyvédi tanácsadást.
import { site } from '../../site.config.mjs';
import { html, esc, huDate } from '../lib/html.mjs';
import { page } from '../layout/base.mjs';
import { breadcrumb } from './service.mjs';

const L = site.legal;
const P = site.privacy;

/** Kötelező adat: ha hiányzik, jól látható jelölés kerül a helyére. */
const need = (value, label) => (value ? esc(value) : `<mark class="todo">kitöltendő: ${esc(label)}</mark>`);

const fullName = () => need(L.registeredName, 'a nyilvántartás szerinti név');
const seat = () => (L.postalCode && L.street ? `${esc(L.postalCode)} ${esc(site.city)}, ${esc(L.street)}` : `${esc(site.city)}, <mark class="todo">kitöltendő: irányítószám, utca, házszám</mark>`);
const effective = () => (L.effectiveDate ? huDate(L.effectiveDate) : '<mark class="todo">kitöltendő: az élesítés napja</mark>');
const usesFreemail = /@freemail\.hu$/i.test(site.email) || /@freemail\.hu$/i.test(site.mail.ownerTo);

const row = (dt, dd) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`;

function legalPage(ctx, { title, description, path, h1, lead, sections }) {
  const crumbs = [
    { name: 'Kezdőlap', path: '/' },
    { name: h1, path },
  ];
  const body = html`<section class="page-hero page-hero--plain" aria-labelledby="oldal-cim">
  <div class="container">
    ${breadcrumb(crumbs)}
    <h1 id="oldal-cim">${h1}</h1>
    <p class="hero-lead">${lead}</p>
  </div>
</section>
<div class="legal-wrap">
  <div class="legal">
    <nav class="legal-toc" aria-label="Tartalomjegyzék">
      <h2 class="footer-title">Tartalom</h2>
      <ol role="list">${sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`)}</ol>
    </nav>
    <article class="prose">
      ${sections.map((s) => html`<section id="${s.id}" aria-labelledby="${s.id}-cim"><h2 id="${s.id}-cim">${s.title}</h2>${s.body}</section>`)}
      <p class="prose-meta">Hatályos: ${effective()}${L.effectiveDate ? ' napjától' : ''}.</p>
    </article>
  </div>
</div>`;
  return page(ctx, { title, description, path, body });
}

// ---------------------------------------------------------------------------
// Impresszum (2001. évi CVIII. törvény 4. §)
// ---------------------------------------------------------------------------
export function imprintPage(ctx) {
  const licence =
    L.licenceNumber && L.licenceAuthority
      ? row('Közúti árufuvarozói engedély száma', esc(L.licenceNumber)) + row('Az engedélyt kiadó hatóság', esc(L.licenceAuthority))
      : '';
  const sections = [
    {
      id: 'uzemelteto',
      title: 'A weboldal üzemeltetője',
      body: html`<dl class="data">
        ${row('Név', `${fullName()} <span class="muted">(egyéni vállalkozó)</span>`)}
        ${row('Székhely', seat())}
        ${row('Telefon', `<a href="tel:${site.phone.href}">${site.phone.display}</a>`)}
        ${row('E-mail', `<a href="mailto:${site.email}">${site.email}</a>`)}
        ${row('Nyilvántartási szám', need(L.registrationNumber, 'egyéni vállalkozói nyilvántartási szám'))}
        ${row('Nyilvántartást vezető szerv', 'Nemzeti Adó- és Vámhivatal (egyéni vállalkozók nyilvántartása)')}
        ${row('Adószám', need(L.taxNumber, 'adószám'))}
        ${licence}
      </dl>`,
    },
    {
      id: 'tarhely',
      title: 'Tárhelyszolgáltató',
      body: html`<dl class="data">
        ${row('Név', 'Cloudflare, Inc.')}
        ${row('Székhely', '101 Townsend St., San Francisco, CA 94107, Amerikai Egyesült Államok')}
        ${row('Telefon', '+1 888 993 5273')}
        ${row('E-mail', 'privacyquestions@cloudflare.com')}
        ${row('Weboldal', '<a href="https://www.cloudflare.com" target="_blank" rel="noopener noreferrer">www.cloudflare.com</a>')}
      </dl>`,
    },
    {
      id: 'szerzoi-jog',
      title: 'Szerzői jogok',
      body: '<p>A weboldal tartalma – a szövegek, a fényképek, a logó és a grafikai elemek – szerzői jogi védelem alatt áll. Bármilyen felhasználásukhoz az üzemeltető előzetes írásbeli hozzájárulása szükséges.</p>',
    },
    {
      id: 'panasz',
      title: 'Panaszkezelés',
      body: html`<p>Ha a munkánkkal kapcsolatban észrevétele vagy panasza van, kérjük, jelezze a fenti elérhetőségek egyikén: igyekszünk mielőbb megoldást találni.</p>
        <p>Ha Ön fogyasztó, és a panaszát nem sikerül rendeznünk, a lakóhelye vagy tartózkodási helye szerint illetékes békéltető testülethez fordulhat (elérhetőségeik: <a href="https://www.bekeltetes.hu" target="_blank" rel="noopener noreferrer">bekeltetes.hu</a>), illetve a területileg illetékes vármegyei kormányhivatal fogyasztóvédelmi hatóságához.</p>`,
    },
    {
      id: 'adatkezeles',
      title: 'Adatkezelés',
      body: '<p>A személyes adatok kezeléséről az <a href="/adatkezeles/">Adatkezelési tájékoztató</a> ad részletes felvilágosítást.</p>',
    },
  ];
  return legalPage(ctx, {
    title: `Impresszum | ${site.name}`,
    description: `A ${site.name} weboldalának üzemeltetői és tárhelyszolgáltatói adatai.`,
    path: '/impresszum/',
    h1: 'Impresszum',
    lead: 'A weboldal üzemeltetőjének és tárhelyszolgáltatójának adatai az elektronikus kereskedelmi szolgáltatásokról szóló 2001. évi CVIII. törvény 4. §-a szerint.',
    sections,
  });
}

// ---------------------------------------------------------------------------
// Adatkezelési tájékoztató (GDPR 13. cikk)
// ---------------------------------------------------------------------------
const purpose = ({ title, sub, data, basis, keep, note }) => html`<div class="purpose">
        <h3>${title}</h3>
        ${sub ? `<p class="purpose-sub">${sub}</p>` : ''}
        <dl class="data data--stack">
          ${row('Kezelt adatok', data)}
          ${row('Jogalap', basis)}
          ${row('Megőrzési idő', keep)}
        </dl>
        ${note ? `<p>${note}</p>` : ''}
      </div>`;

export function privacyPage(ctx) {
  const channels = ['telefon', 'e-mail', ...(site.form.enabled ? ['a weboldal ajánlatkérő űrlapja'] : []), ...P.messagingApps];
  const purposes = [
    purpose({
      title: 'Ajánlatkérés, kapcsolatfelvétel',
      sub: `Csatornák: ${channels.join(', ')}.`,
      data: 'név, telefonszám, e-mail-cím, a munka helyszíne, a feladat leírása, az Ön által küldött helyszíni fotók',
      basis: 'a szerződés megkötését megelőzően, az Ön kérésére tett lépések – GDPR 6. cikk (1) bekezdés b) pont',
      keep: `ha megrendelés jön létre, a „Munkavégzés” pont szerint; ha nem, az ajánlatkéréstől számított ${esc(P.quoteRetention)}`,
      note: site.form.enabled ? 'Az űrlap elküldése után a megadott e-mail-címre visszaigazolást küldünk az ajánlatkérésről.' : '',
    }),
    purpose({
      title: 'Munkavégzés, fuvarozás',
      data: 'név, cím, telefonszám, a munkavégzés helyszíne (szükség esetén helyrajzi szám), a fel- és lerakodás címe, az időpont; cég esetén a kapcsolattartó neve és elérhetősége',
      basis: 'a szerződés teljesítése – GDPR 6. cikk (1) bekezdés b) pont',
      keep: 'a munka elvégzésétől számított 5 évig (a Polgári Törvénykönyv szerinti általános elévülési idő)',
    }),
    purpose({
      title: 'Számlázás',
      data: 'név, cím, cég esetén adószám, a szolgáltatás megnevezése és összege',
      basis: 'jogi kötelezettség teljesítése – GDPR 6. cikk (1) bekezdés c) pont (az általános forgalmi adóról szóló 2007. évi CXXVII. törvény és a számvitelről szóló 2000. évi C. törvény)',
      keep: 'a számla kiállításától számított 8 évig (a számviteli törvény 169. §-a szerint)',
    }),
    purpose({
      title: 'Fuvarokmányok (fuvarlevél, szállítólevél)',
      data: 'a feladó és a címzett neve, címe, a fel- és lerakodás helye, aláírás',
      basis: 'a szerződés teljesítése, illetve jogi kötelezettség teljesítése – GDPR 6. cikk (1) bekezdés b) és c) pont',
      keep: 'a számviteli bizonylatokra vonatkozó szabályok szerint 8 évig',
    }),
    P.wasteTransport === true
      ? purpose({
          title: 'Építési-bontási hulladék szállítása',
          data: 'a megrendelő neve, címe, a hulladék keletkezésének helye',
          basis: 'jogi kötelezettség teljesítése – GDPR 6. cikk (1) bekezdés c) pont (hulladékgazdálkodási nyilvántartási és adatszolgáltatási előírások)',
          keep: 'a hulladékgazdálkodási előírásokban meghatározott ideig',
        })
      : '',
    purpose({
      title: 'A weboldal látogatása',
      data: 'IP-cím, a böngésző és az eszköz típusa, a látogatás időpontja, a megnyitott oldal címe (a tárhely technikai naplói)',
      basis: 'jogos érdek: a weboldal biztonságos, üzembiztos működtetése és a támadások kivédése – GDPR 6. cikk (1) bekezdés f) pont',
      keep: 'a tárhelyszolgáltató (Cloudflare) rövid ideig, a saját szabályai szerint őrzi',
      note: 'Ezeket a naplókat nem kapcsoljuk össze más adattal, és nem használjuk a látogatók azonosítására.',
    }),
    purpose({
      title: 'Referenciafotók (weboldal, Facebook)',
      data: 'a munkákról készült fényképek; ha felismerhető személy látható rajtuk, az ő képmása',
      basis: 'felismerhető személy esetén az érintett hozzájárulása – GDPR 6. cikk (1) bekezdés a) pont',
      keep: 'a hozzájárulás visszavonásáig; ezután a képet eltávolítjuk',
      note: 'Felismerhető személyt ábrázoló fotót csak az érintett hozzájárulásával teszünk közzé. Ha egy képen felismeri magát, és kéri az eltávolítását, jelezze az elérhetőségeink egyikén.',
    }),
  ];

  const recipients = [
    '<li><strong>Cloudflare, Inc.</strong> (101 Townsend St., San Francisco, CA 94107, USA) – a weboldal tárhelyszolgáltatója.</li>',
    site.form.enabled
      ? '<li><strong>Plus Five Five, Inc. („Resend”)</strong> (2261 Market Street #5039, San Francisco, CA 94114, USA) – az ajánlatkérő űrlapról érkező üzenetek és a visszaigazoló e-mailek kézbesítése.</li>'
      : '',
    usesFreemail ? '<li><strong>Mediaworks Hungary Zrt.</strong> (1082 Budapest, Üllői út 48.) – a freemail.hu levelezőszolgáltatás üzemeltetője, ahol az e-mailjeinket fogadjuk.</li>' : '',
    '<li><strong>Meta Platforms Ireland Limited</strong> (Merrion Road, Dublin 4, D04 X2K5, Írország) – a Facebook és a Messenger üzemeltetője. A Facebook-oldalunk látogatási statisztikái tekintetében a Metával közös adatkezelők vagyunk; a Meta adatkezeléséről a Facebook saját adatkezelési szabályzata ad tájékoztatást.</li>',
    `<li><strong>Könyvelő${P.accountant ? `: ${esc(P.accountant)}` : ''}</strong> és a <strong>számlázóprogram üzemeltetője${P.invoicingProvider ? `: ${esc(P.invoicingProvider)}` : ''}</strong> – a számlák kiállítása és könyvelése.</li>`,
    '<li><strong>Nemzeti Adó- és Vámhivatal</strong> – a számlaadatok jogszabályban előírt adatszolgáltatása.</li>',
    P.staffAccess === false ? '' : '<li><strong>A munka elvégzésében közreműködők</strong> (ha vannak) – csak a feladatukhoz szükséges adatokat ismerhetik meg, például a helyszínt és a kapcsolattartó telefonszámát.</li>',
  ];

  const sections = [
    {
      id: 'adatkezelo',
      title: 'Az adatkezelő',
      body: html`<p>Ez a tájékoztató arról szól, hogyan kezeljük a személyes adatokat a weboldalon, az ajánlatkérések során és a megrendelt munkák elvégzésekor. Az adatkezelés az Európai Unió általános adatvédelmi rendelete (GDPR) és az információs önrendelkezési jogról szóló 2011. évi CXII. törvény szerint történik.</p>
      <dl class="data">
        ${row('Név', `${fullName()} <span class="muted">(egyéni vállalkozó)</span>`)}
        ${row('Székhely', seat())}
        ${row('Nyilvántartási szám', need(L.registrationNumber, 'egyéni vállalkozói nyilvántartási szám'))}
        ${row('Adószám', need(L.taxNumber, 'adószám'))}
        ${row('Telefon', `<a href="tel:${site.phone.href}">${site.phone.display}</a>`)}
        ${row('E-mail', `<a href="mailto:${site.email}">${site.email}</a>`)}
      </dl>
      <p>Adatvédelmi tisztviselő kijelölésére nem vagyunk kötelesek. Adatkezelési kérdésekben a fenti elérhetőségeken kereshet minket.</p>`,
    },
    {
      id: 'celok',
      title: 'Milyen adatokat kezelünk, és miért?',
      body: html`<p>Csak azokat az adatokat kérjük el, amelyek az ajánlathoz, a munka elvégzéséhez és a számlázáshoz szükségesek.</p>${purposes}`,
    },
    {
      id: 'sutik',
      title: 'Sütik (cookie-k)',
      body: html`<p>A weboldal <strong>nem használ követő, statisztikai vagy hirdetési sütiket</strong>, ezért süti-hozzájárulást sem kérünk.</p>
      <p>A tárhelyszolgáltató a weboldal védelméhez olyan, feltétlenül szükséges sütit helyezhet el, amely a kártékony robotok kiszűrését szolgálja (például <code>__cf_bm</code>). Ez a látogatók követésére nem alkalmas, és hozzájárulás nélkül is használható.</p>
      <p>Az oldal nem tölt be külső szolgáltatótól betűtípust, térképet, videót vagy közösségimédia-modult, így ilyen módon sem jut adat harmadik félhez.</p>`,
    },
    {
      id: 'cimzettek',
      title: 'Kik ismerhetik meg az adatokat?',
      body: html`<p>Az adatokat nem adjuk el, és hirdetési célra nem adjuk át senkinek. A működésünkhöz az alábbi szolgáltatók és szervek közreműködése szükséges:</p>
      <ul>${recipients}</ul>
      <p>Ezen túl adatot csak jogszabályi kötelezettség alapján adunk át hatóságnak vagy bíróságnak.</p>`,
    },
    {
      id: 'tovabbitas',
      title: 'Adattovábbítás az Európai Unión kívülre',
      body: `<p>A Cloudflare${site.form.enabled ? ' és a Resend' : ''} egyesült államokbeli vállalkozás, ezért az általuk kezelt adatok az Amerikai Egyesült Államokba is eljuthatnak. ${site.form.enabled ? 'Mindkét szolgáltató' : 'A szolgáltató'} tanúsítvánnyal rendelkezik az EU–USA adatvédelmi keretrendszerben (Data Privacy Framework), amelyről az Európai Bizottság megfelelőségi határozatot hozott; az adattovábbítás így a GDPR 45. cikke alapján jogszerű.</p>`,
    },
    {
      id: 'biztonsag',
      title: 'Adatbiztonság',
      body: '<p>A weboldal titkosított (HTTPS) kapcsolaton érhető el. Az adatokhoz csak az fér hozzá, akinek a munkájához szükséges; a papíralapú iratokat zárt helyen őrizzük.</p>',
    },
    {
      id: 'jogok',
      title: 'Az Ön jogai',
      body: html`<p>Az adatkezeléssel kapcsolatban Ön bármikor:</p>
      <ul>
        <li><strong>tájékoztatást kérhet</strong> arról, milyen adatait kezeljük, és másolatot kérhet róluk (hozzáférés);</li>
        <li>kérheti a pontatlan adatok <strong>helyesbítését</strong>;</li>
        <li>kérheti az adatai <strong>törlését</strong>, ha a kezelésükre már nincs szükség, vagy a kezelés jogellenes;</li>
        <li>kérheti az adatkezelés <strong>korlátozását</strong>;</li>
        <li>kérheti, hogy az Ön által megadott adatokat elterjedt formátumban kiadjuk (<strong>adathordozhatóság</strong>);</li>
        <li><strong>tiltakozhat</strong> a jogos érdeken alapuló adatkezelés ellen;</li>
        <li>a hozzájárulásán alapuló adatkezelésnél a <strong>hozzájárulását bármikor visszavonhatja</strong> – ez a visszavonás előtti adatkezelés jogszerűségét nem érinti.</li>
      </ul>
      <p>Kérését a fenti elérhetőségek bármelyikén jelezheti. Indokolatlan késedelem nélkül, legkésőbb egy hónapon belül válaszolunk.</p>`,
    },
    {
      id: 'jogorvoslat',
      title: 'Panasz és jogorvoslat',
      body: html`<p>Ha úgy látja, hogy az adatait nem megfelelően kezeljük, kérjük, először minket keressen meg. Emellett panaszt tehet a felügyeleti hatóságnál:</p>
      <dl class="data">
        ${row('Hatóság', 'Nemzeti Adatvédelmi és Információszabadság Hatóság (NAIH)')}
        ${row('Cím', '1055 Budapest, Falk Miksa utca 9–11.')}
        ${row('Postacím', '1363 Budapest, Pf. 9.')}
        ${row('Telefon', '+36 1 391 1400')}
        ${row('E-mail', 'ugyfelszolgalat@naih.hu')}
        ${row('Weboldal', '<a href="https://www.naih.hu" target="_blank" rel="noopener noreferrer">www.naih.hu</a>')}
      </dl>
      <p>Jogainak megsértése esetén bírósághoz is fordulhat; a pert a lakóhelye vagy tartózkodási helye szerinti törvényszék előtt is megindíthatja.</p>`,
    },
    {
      id: 'egyeb',
      title: 'Egyéb tudnivalók',
      body: html`<p>Automatizált döntéshozatalt és profilalkotást nem végzünk.</p>
      <p>A tájékoztatót módosíthatjuk, ha a működésünk vagy a jogszabályok változnak. A mindenkor hatályos változat ezen az oldalon érhető el.</p>`,
    },
  ];

  return legalPage(ctx, {
    title: `Adatkezelési tájékoztató | ${site.name}`,
    description: `Hogyan kezeli a személyes adatokat a ${site.name}: ajánlatkérés, munkavégzés, számlázás, a weboldal látogatása és a referenciafotók.`,
    path: '/adatkezeles/',
    h1: 'Adatkezelési tájékoztató',
    lead: 'Közérthetően arról, milyen személyes adatokat kezelünk, miért, meddig, és milyen jogai vannak ezzel kapcsolatban.',
    sections,
  });
}
