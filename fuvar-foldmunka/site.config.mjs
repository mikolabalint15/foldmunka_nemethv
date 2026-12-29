// ============================================================================
//  A weboldal összes adata egy helyen.
//  Ha itt átírsz valamit (telefonszám, domain, település, jogi adat), a következő
//  `npm run build` minden oldalon, a keresőknek szóló adatokban és az e-mailekben
//  is átvezeti.
//
//  Az üresen hagyott ('') kötelező mezők helyén az előnézetben sárga
//  „kitöltendő” jelölés látszik, éles build (`npm run build:prod`) pedig addig
//  nem készül, amíg hiányzik valami.
// ============================================================================

export const site = {
  // --- Domain ---------------------------------------------------------------
  domain: 'nemethviktorfoldmunka.hu',
  domainFinal: true, // a fenti a végleges domain

  // --- A vállalkozás ----------------------------------------------------------
  name: 'Németh Viktor E.V.',
  shortName: 'Németh Viktor',
  tagline: 'Fuvarozás és földmunka',
  foundingYear: 2025,
  city: 'Tapolca',

  phone: { display: '+36 30 275 6555', href: '+36302756555' },
  // A weboldalon megjelenő e-mail-cím. Ha elkészült a saját domaines cím
  // (pl. info@…), ide azt kell beírni.
  email: 'nemvik123@freemail.hu',
  facebook: 'https://www.facebook.com/profile.php?id=61587512997068',

  // --- Szolgáltatási terület ---------------------------------------------------
  // A településlistát az ügyfél 2026 decemberében jóváhagyta (Révfülöppel és Szigligettel).
  areaConfirmed: true,
  counties: [
    { name: 'Veszprém megye', towns: ['Tapolca', 'Sümeg', 'Badacsonytomaj', 'Révfülöp', 'Szigliget', 'Ajka', 'Veszprém'] },
    { name: 'Zala megye', towns: ['Keszthely', 'Hévíz'] },
    { name: 'Somogy megye', towns: ['Marcali'] },
  ],

  // --- Fotók -----------------------------------------------------------------
  photos: {
    // Öt fotón (05., 08., 14., 19., 46.) személy látszik. Csak az itt felsorolt sorszámúak
    // jelennek meg; a többi a kész oldalba (dist/) sem kerül bele.
    // Az ügyfél válasza: 08., 14., 19. kikerülhet, a 05. NEM.
    // A 46. a kitételre küldött képek között érkezett (2026. december 29.).
    personPhotosAllowed: [8, 14, 19, 46],
  },

  // --- Jogi adatok (Impresszum + Adatkezelési tájékoztató) ----------------------
  // Az árajánlat 7. fejezete szerint az ügyfél adja meg.
  legal: {
    registeredName: 'Németh Viktor Tamás e.v.', // a nyilvántartás szerinti pontos név, pl. „Németh Viktor e.v.”
    postalCode: '8297', // a székhely irányítószáma
    street: 'Bán Sándor u. 8.', // a székhely utca, házszám
    registrationNumber: '60479130', // egyéni vállalkozói nyilvántartási szám
    taxNumber: '91095596-1-39', // adószám
    // Közúti árufuvarozói engedély – ha van (3,5 t feletti járművel, díj ellenében
    // végzett fuvarozáshoz kell). Ha nincs, mindkettő maradjon üres.
    licenceNumber: 'AF-19-002780/1/2025',
    licenceAuthority: 'Veszprém Megyei Kormányhivatal',
    effectiveDate: '2026-12-30', // a jogi oldalak hatálybalépése = az élesítés napja, pl. '2027-01-15'
  },

  // --- Az Adatkezelési tájékoztató kérdései (árajánlat 6. fejezet) ---------------
  // null = az ügyfél még nem válaszolt; a tájékoztató addig az óvatosabb szöveget használja.
  privacy: {
    quoteRetention: '1 évig', // meddig őrzi az ajánlatkérők adatait, ha nem lett megrendelés
    // Az építési-bontási hulladékra vonatkozó pont. Az ügyfél kérésére az oldalon csak
    // „törmelék” szerepelhet, mert a hulladékszállítási engedélye még nincs meg.
    // Ha megvan az engedély: true.
    wasteTransport: false,
    staffAccess: false, // van-e alkalmazott vagy alvállalkozó, aki hozzáfér az ügyféladatokhoz?
    accountant: '', // a könyvelő neve (elhagyható – akkor csak „könyvelő” szerepel)
    invoicingProvider: '', // a számlázóprogram üzemeltetője (elhagyható)
    messagingApps: ['Facebook Messenger'], // a telefonon és e-mailen túli csatornák
  },

  // --- Ajánlatkérő űrlap és e-mailek (Resend) ------------------------------------
  form: {
    enabled: true,
    endpoint: '/api/ajanlatkeres',
  },
  mail: {
    // A feladó a saját domainről megy (a Resendben hitelesített domain kell hozzá).
    fromName: 'Németh Viktor E.V.',
    fromLocalPart: 'info', // → info@<domain>
    // Ide érkezik az értesítés az új ajánlatkérésről. Felülírható a Cloudflare-ben
    // a MAIL_TO környezeti változóval.
    ownerTo: 'nemvik123@freemail.hu',
  },
};

// --- Származtatott értékek (ezeket nem kell szerkeszteni) -------------------------
export const siteUrl = `https://${site.domain}`;
export const mailFrom = `${site.mail.fromName} <${site.mail.fromLocalPart}@${site.domain}>`;
export const allTowns = site.counties.flatMap((c) => c.towns);

/** A még hiányzó, élesítéshez kötelező adatok listája (üres tömb = minden megvan). */
export function missingForLaunch() {
  const m = [];
  if (!site.domainFinal) m.push('végleges domain (site.domain + domainFinal: true)');
  const L = site.legal;
  if (!L.registeredName) m.push('a vállalkozás nyilvántartás szerinti neve (legal.registeredName)');
  if (!L.postalCode || !L.street) m.push('a székhely teljes címe (legal.postalCode, legal.street)');
  if (!L.registrationNumber) m.push('nyilvántartási szám (legal.registrationNumber)');
  if (!L.taxNumber) m.push('adószám (legal.taxNumber)');
  if (!L.effectiveDate) m.push('a jogi oldalak hatálybalépésének napja (legal.effectiveDate)');
  if (!!L.licenceNumber !== !!L.licenceAuthority) m.push('az engedély száma és a kiadó hatóság együtt kell (legal.licenceNumber, legal.licenceAuthority)');
  return m;
}

/** Jóváhagyásra váró döntések – nem akadályozzák a buildet, de élesítés előtt tisztázandók. */
export function openQuestions() {
  const q = [];
  if (!site.areaConfirmed) q.push('a települések listájának jóváhagyása (areaConfirmed)');
  if (!site.privacy.wasteTransport) q.push('megvan-e már a hulladékszállítási engedély? Ha igen: privacy.wasteTransport: true');
  if (site.privacy.staffAccess === null) q.push('van-e alkalmazott/alvállalkozó, aki ügyféladatot lát? (privacy.staffAccess)');
  if (!site.legal.licenceNumber) q.push('van-e közúti árufuvarozói engedély? Ha igen, a száma és a kiadó hatóság az Impresszumba kell (legal.licenceNumber)');
  return q;
}
