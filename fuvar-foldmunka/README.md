# Németh Viktor E.V. – weboldal

Fuvarozás és gépi földmunka, Tapolca. Statikus weboldal saját, függőség nélküli
generátorral; tárhely: Cloudflare Pages; az ajánlatkérő űrlap leveleit a Resend küldi.

- **Arculat:** „Antracit és sárga” (3. logóváltozat) – Big Shoulders + Inter
- **Oldalak:** kezdőlap, 4 szolgáltatás-aloldal, Adatkezelési tájékoztató, Impresszum,
  köszönő- és hibaoldal, 404, valamint (csak a tesztváltozatban) e-mail-előnézet
- **Nincs:** süti, követőkód, külső betűtípus, CDN, npm-függőség

## Gyors kezdés

Node.js 20 vagy újabb kell hozzá, telepíteni semmit nem kell.

```bash
npm run dev          # helyi előnézet: http://localhost:8788 (mentéskor magától frissül)
npm run build        # előnézeti változat a dist/ mappába
npm run check        # a kész oldal önellenőrzése (hivatkozások, képek, SEO-adatok)
npm test             # az űrlapot fogadó függvény tesztjei (levél nem megy ki)
npm run build:prod   # éles változat – csak akkor készül el, ha minden kötelező adat megvan
```

A kész HTML-ek a `dist/` mappában vannak (pl. `dist/index.html`,
`dist/gepi-foldmunka/index.html`). Ezeket **nem kézzel kell szerkeszteni**: a `src/`
sablonjaiból és a `site.config.mjs` adataiból készülnek, a következő build felülírja őket.

## Mit hol találok?

```
site.config.mjs          ← MINDEN ADAT EGY HELYEN: név, telefon, e-mail, domain,
                           települések, jogi adatok, az űrlap és a levelek beállításai
src/
  data/                    szolgáltatások, géppark, fotók listája (szövegek, képaláírások)
  pages/                   az oldalak sablonjai (home, service, legal, misc)
  layout/                  közös váz (fejléc, lábléc) és építőelemek (galéria, űrlap…)
  email/                   a két e-mail sablonja + a beküldött adatok feldolgozása
  shared/validation.mjs    az űrlap ellenőrzési szabályai – a szerver ÉS a böngésző is ezt használja
  styles/                  stíluslap 5 részben (01-base … 05-motion), a build fűzi össze
  scripts/site.js          menü, galéria, képnézegető, űrlap, animációk
  lib/                     segédfüggvények: HTML, ikonok + logó (SVG), SEO-adatok
functions/api/ajanlatkeres.js   Cloudflare-függvény: fogadja az űrlapot, küld a Resenddel
public/                  változtatás nélkül átmásolt fájlok: fotók, betűk, ikonok, OG-kép
scripts/                 build.mjs (generátor), dev.mjs (helyi szerver), check.mjs (önellenőrzés)
tests/                   a függvény és az ellenőrzési szabályok tesztjei
tools/make-images.mjs    képgenerátor (közepes fotók, OG-kép, logó, ikonok) – ritkán kell
```

### Gyakori módosítások

| Mit szeretnék? | Hol? |
| --- | --- |
| Telefonszám, e-mail, Facebook, domain | `site.config.mjs` |
| Települések, megyék | `site.config.mjs` → `counties` |
| Jogi adatok (cím, adószám, nyilvántartási szám…) | `site.config.mjs` → `legal` |
| Szolgáltatás szövege, „Mit vállalunk?” lista, GYIK | `src/data/services.mjs` |
| Gép adatai | `src/data/machines.mjs` |
| Fotó címe, alt szövege, sorrendje | `src/data/photos.mjs` |
| Kezdőlap szövegei | `src/pages/home.mjs` |
| Színek, betűméretek, térközök | `src/styles/01-base.css` (a `:root` változói) |
| A levelek szövege | `src/email/templates.mjs` |

### Új fotó felvétele

1. A képet (1800 px hosszabb oldal, `.webp`) tedd a `public/kepek/munkak/` mappába,
   beszédes, ékezet nélküli fájlnévvel.
2. Vedd fel a `src/data/photos.mjs` listájába (kategória, cím, alt szöveg).
3. Készítsd el a kisebb változatokat: `npm install --no-save puppeteer-core`, majd
   `node tools/make-images.mjs --photos` (a gépre telepített Chrome-ot használja).
   Ez a `w420/`, `w640/`, `w880/`, `w1200/` almappákba teszi a kicsinyített képeket.

**Miért kell ennyi méret?** A böngésző mindig a kijelzőhöz legközelebbi fájlt tölti le
(`srcset`): egy kis galériaképhez ~20–80 KB megy le a ~480 KB-os eredeti helyett.
A lépcsők listája két helyen szerepel, együtt kell módosítani őket:
`tools/make-images.mjs` (`STEPS`) és `src/layout/parts.mjs` (`PHOTO_STEPS`).

Ha a képen **felismerhető személy** van, jelöld `person: true`-val: ezek csak akkor
jelennek meg, ha a `site.config.mjs`-ben `photos.showPersonPhotos: true`
(vagyis megvan az érintett hozzájárulása).

## Előnézeti és éles változat

| | Előnézet (`npm run build`) | Éles (`npm run build:prod`) |
| --- | --- | --- |
| Keresők | rejtve (`noindex`, `robots.txt: Disallow`) | indexelhető, oldaltérképpel |
| Hiányzó adat | sárga „kitöltendő” jelölés | a build hibával megáll |
| E-mail-előnézet | `/email-elonezet/` | nincs benne |
| Beágyazott stílus (CSP) | engedett (az e-mail-előnézet miatt) | tiltott |

A build végén kiírja, mi hiányzik még az élesítéshez, és mi vár az ügyfél döntésére.

## Élesítés lépésről lépésre

### 1. Domain és adatok

A `site.config.mjs`-ben:

- `domain`: a megvásárolt domain, és `domainFinal: true`;
- `legal`: nyilvántartás szerinti név, a székhely teljes címe, nyilvántartási szám,
  adószám, (ha van) közúti árufuvarozói engedély száma + kiadó hatóság,
  `effectiveDate` = az élesítés napja;
- `areaConfirmed`, `privacy.*`: az ügyfél válaszai szerint (lásd „Nyitott kérdések”);
- ha lesz saját domaines levelezés (pl. `info@…`), az `email` mezőbe az kerüljön.

### 2. Git-tároló

A mappa még nem Git-tároló. Kezdés: `git init`, majd privát tároló GitHubon vagy
GitLabon. A `.gitignore` kizárja a `dist/` mappát és a titkos `.dev.vars` fájlt.

### 3. Cloudflare Pages

Workers & Pages → Create → Pages → Connect to Git:

| Beállítás | Érték |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |

Settings → Variables and Secrets:

| Név | Környezet | Érték |
| --- | --- | --- |
| `SITE_ENV` | Production | `production` (ettől lesz éles a build) |
| `RESEND_API_KEY` | Production | a Resend kulcsa – **Encrypt** (titkosként) |
| `EMAIL_DRY_RUN` | Preview | `1` (az előnézeti telepítések ne küldjenek levelet) |
| `MAIL_TO` | nem kötelező | ha az értesítés más címre menjen, mint ami a configban van |
| `MAIL_FROM` | nem kötelező | ha a feladó eltér a `Név <info@domain>` alaptól |

A `functions/` mappát a Pages magától felismeri; a `dist/_routes.json` miatt a függvény
csak az `/api/*` útvonalon fut, minden más statikus fájl.

Ezután: Custom domains → a domain hozzáadása. A `www.` változatot érdemes átirányítani
a fő címre (Rules → Redirect Rules).

### 4. Resend (az űrlap levelei)

1. resend.com → fiók → **Domains → Add Domain**: a weboldal domainje. Ha a felület
   felkínálja a régióválasztást, az EU-t (Írország) érdemes választani.
2. A Resend által megadott DNS-rekordokat fel kell venni a Cloudflare DNS-ben
   (jellemzően DKIM: TXT a `resend._domainkey` néven; SPF: TXT és MX a `send`
   aldomainen – mindig azt vedd fel, amit a Resend felülete kiír). Ha CNAME-rekordot
   is kér, az **„DNS only”** (szürke felhő) legyen, ne proxyzott.
3. Hitelesítés után **API Keys → Create**: „Sending access”, csak erre a domainre.
   A kulcs a Cloudflare-be kerül titkosként (`RESEND_API_KEY`), a tárolóba soha.
4. Próba az éles oldalon egy saját e-mail-címmel. Ellenőrizd, hogy
   – megjön-e az értesítés és a köszönő levél (levélszemét mappa is!),
   – az értesítésre adott **Válasz** az érdeklődő címére megy-e
     (a `reply_to` mezőt élesben még nem lehetett kipróbálni),
   – a levelekben megjelenik-e a logó.

Az ingyenes Resend-csomag napi 100, havi 3000 levelet enged – ez az oldal két levelet
küld ajánlatkérésenként.

**Mit küld a rendszer?** Az `/email-elonezet/` oldal (csak a tesztváltozatban)
pontosan azt mutatja, ami kimegy: ugyanabból a sablonból készül, mint az éles levél.

### 5. Saját domaines e-mail-cím (nem kötelező)

A Resend csak küld. Ha `info@domain` címre érkező leveleket is szeretne az ügyfél,
a legegyszerűbb a **Cloudflare Email Routing** (ingyenes): a beérkező levelet
továbbítja a meglévő freemailes címre. A gyökérdomain MX-rekordjait használja, a
Resend `send.` aldomainjével nem ütközik.

### 6. Élesítés előtti ellenőrzés

- [ ] `npm run build:prod` hiba nélkül lefut, `npm run check` és `npm test` zöld
- [ ] az Impresszumban és az Adatkezelési tájékoztatóban nincs „kitöltendő”
- [ ] próba-ajánlatkérés: mindkét levél megérkezett
- [ ] megosztás Messengeren/Viberen: megjelenik az előnézeti kép
- [ ] Google Search Console: domain hozzáadása, `sitemap.xml` beküldése
- [ ] Google Cégprofil: a weboldal címének megadása (ha van profil)

## Az űrlap ellenőrzése

A mezők szabályai egy helyen vannak: `src/shared/validation.mjs` (név, magyar és külföldi
telefonszám, e-mail-cím, helyszín, üzenet hossza, hozzájárulás). Három rétegben érvényesülnek:

1. **HTML-attribútumok** (`required`, `minlength`, `pattern`…) – JavaScript nélkül is működnek;
2. **böngésző** – mezőnként, gépelés közben: piros keret + magyar hibaüzenet, zöld pipa,
   a telefonszám egységes alakra hozása, elírt e-mail-cím esetén javaslat (`gmial.com` → `gmail.com`);
3. **szerver** – a Cloudflare-függvény ugyanazokkal a szabályokkal újra ellenőriz (422 + mezőnkénti üzenet).

A build a szabályokat a `/* @include validation */` jelölő helyére másolja a `src/scripts/site.js`-ben,
így a böngésző és a szerver szabályai nem térhetnek el. Szabályt módosítani csak a
`validation.mjs`-ben kell; a tesztek: `tests/validation.test.mjs`.

## Az űrlap védelme

- rejtett csapdamező és időcsapda a robotok ellen (siker látszik, levél nem megy);
- csak a saját oldalról érkező kérést fogad (Origin-ellenőrzés), méretkorláttal;
- minden beküldött adatot megtisztít és HTML-ben biztonságosan jelenít meg;
- ugyanaz a beküldés újrapróbálva sem megy ki kétszer (Idempotency-Key).

Ha mégis érkezne kéretlen forgalom: Cloudflare → Security → WAF → Rate limiting rule
az `/api/ajanlatkeres` útvonalra, vagy Turnstile hozzáadása az űrlaphoz.

## Nyitott kérdések az ügyfél felé

A `site.config.mjs` jelzi, a build végén is megjelennek:

1. a végleges domain és a jogi adatok (név, cím, nyilvántartási szám, adószám);
2. a településlista jóváhagyása;
3. a négy, személyt is mutató fotó (05., 08., 14., 19.) közzétehető-e;
4. szállít-e építési-bontási hulladékot (az Adatkezelési tájékoztató egy pontja múlik rajta);
5. van-e alkalmazott/alvállalkozó, aki ügyféladatot lát; ki a könyvelő, mi a számlázóprogram;
6. van-e közúti árufuvarozói engedély (ha igen, az Impresszumba kell a száma).

A jogi szövegek az árajánlat 6–7. fejezetét követik; egyedi ügyvédi tanácsadást nem
helyettesítenek.
