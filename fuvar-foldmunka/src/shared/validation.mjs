// Az ajánlatkérő űrlap mezőszabályai – EGY helyen.
//
// Ezt a fájlt használja a szerver (src/email/inquiry.mjs), és a build ugyanezt másolja be
// a böngészőben futó szkriptbe is (src/scripts/site.js, az „@include validation” jel helyére).
// Így a böngésző és a szerver szabályai és üzenetei nem térhetnek el egymástól.
//
// Fontos: a fájl szkriptként is fut, ezért csak „var” és „function” legyen benne,
// import nélkül; az „export” szót a build a böngészős változatból kiveszi.

export var LIMITS = { nev: 80, telefon: 30, email: 120, helyszin: 80, uzenet: 2000, uzenetMin: 10 };

var EMAIL_RE = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[a-z]{2,}$/i;
var LINK_RE = /https?:\/\/|www\./i;
var PHONE_CHARS_RE = /^[+\d][\d\s()/.-]*$/;
var HU_MOBILE_RE = /^(20|21|30|31|50|70)/; // ezeknél a körzetszám után 7 számjegy áll
var PHONE_EXAMPLE = 'Példa: +36 30 123 4567';

// Betűk számolása (ékezetes és nem latin betűk is); régi böngészőben szűkebb készlettel.
var LETTER_RE;
try {
  LETTER_RE = new RegExp('\\p{L}', 'gu');
} catch (e) {
  LETTER_RE = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/g;
}
function letters(v) {
  var m = String(v).match(LETTER_RE);
  return m ? m.length : 0;
}

/** Magyar telefonszám belföldi része (a +36 / 06 után), vagy null, ha nem magyar számnak látszik. */
export function huNationalNumber(value) {
  var v = String(value).replace(/\s+/g, '');
  var d = v.replace(/\D/g, '');
  if (v.charAt(0) === '+') return d.indexOf('36') === 0 ? d.slice(2) : null;
  if (d.indexOf('0036') === 0) return d.slice(4);
  if (d.indexOf('06') === 0) return d.slice(2);
  return null;
}

/** Érvényes magyar számot egységes alakra hoz: +36 30 123 4567. Minden mást változatlanul hagy. */
export function formatPhone(value) {
  var v = String(value).replace(/\s+/g, ' ').trim();
  var n = huNationalNumber(v);
  if (n === null || fieldError('telefon', v)) return v;
  var area = n.length === 8 && n.charAt(0) === '1' ? 1 : 2; // Budapest körzetszáma egyjegyű
  return '+36 ' + n.slice(0, area) + ' ' + n.slice(area, area + 3) + ' ' + n.slice(area + 3);
}

// Gyakori elírások az e-mail-cím végén → a helyes alak (csak javaslat, nem kötelező elfogadni).
var EMAIL_TYPOS = {
  'gmail.con': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'freemial.hu': 'freemail.hu',
  'fremail.hu': 'freemail.hu',
  'freemai.hu': 'freemail.hu',
  'freemail.hi': 'freemail.hu',
  'freemail.hy': 'freemail.hu',
  'citromial.hu': 'citromail.hu',
  'citromai.hu': 'citromail.hu',
  'hotmail.con': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'outlook.con': 'outlook.com',
  'outlok.com': 'outlook.com',
  'yahoo.con': 'yahoo.com',
  'yaho.com': 'yahoo.com',
  'icloud.con': 'icloud.com',
};
/** Ha az e-mail-cím vége ismert elírás, a javított címet adja vissza, különben üres szöveget. */
export function suggestEmail(value) {
  var v = String(value).trim();
  var at = v.lastIndexOf('@');
  if (at < 1) return '';
  var domain = v.slice(at + 1).toLowerCase();
  return Object.prototype.hasOwnProperty.call(EMAIL_TYPOS, domain) ? v.slice(0, at + 1) + EMAIL_TYPOS[domain] : '';
}

/**
 * Egy mező ellenőrzése. Üres szöveget ad vissza, ha a mező rendben van, különben a hibaüzenetet.
 *   name:    nev | telefon | email | helyszin | uzenet | adatkezeles
 *   checked: jelölőnégyzetnél a bejelölt állapot
 */
export function fieldError(name, value, checked) {
  var v = String(value === null || value === undefined ? '' : value).trim();
  var d;
  var n;
  switch (name) {
    case 'nev':
      if (!v) return 'Kérjük, adja meg a nevét.';
      if (LINK_RE.test(v) || /[<>@]/.test(v)) return 'Ide csak a nevét írja – webcím vagy e-mail-cím nélkül.';
      if (v.length < 2 || letters(v) < 2) return 'Kérjük, a teljes nevét adja meg (legalább 2 betű).';
      if (v.length > LIMITS.nev) return 'A név legfeljebb ' + LIMITS.nev + ' karakter lehet.';
      return '';

    case 'telefon':
      if (!v) return 'Kérjük, adja meg a telefonszámát, hogy visszahívhassuk.';
      if (!PHONE_CHARS_RE.test(v)) return 'A telefonszámban csak számjegy, szóköz és + jel lehet. ' + PHONE_EXAMPLE;
      d = v.replace(/\D/g, '');
      n = huNationalNumber(v);
      if (n !== null) {
        if (n.length < (HU_MOBILE_RE.test(n) ? 9 : 8)) return 'A telefonszám túl rövid: hiányzik belőle számjegy. ' + PHONE_EXAMPLE;
        if (n.length > 9) return 'A telefonszám túl hosszú: a kelleténél több benne a számjegy. ' + PHONE_EXAMPLE;
        return '';
      }
      if (d.length < 7) return 'A telefonszám túl rövid. ' + PHONE_EXAMPLE;
      if (d.length > 15) return 'A telefonszám túl hosszú. ' + PHONE_EXAMPLE;
      return '';

    case 'email':
      if (!v) return 'Kérjük, adja meg az e-mail-címét – ide küldjük a visszaigazolást.';
      if (/\s/.test(v)) return 'Az e-mail-címben nem lehet szóköz.';
      if (v.indexOf('@') === -1) return 'Az e-mail-címből hiányzik a @ jel. Példa: nev@example.hu';
      if (v.length > LIMITS.email || !EMAIL_RE.test(v) || /\.\.|^\.|\.@|@[.-]/.test(v)) return 'Ez nem tűnik érvényes e-mail-címnek. Példa: nev@example.hu';
      return '';

    case 'helyszin': // nem kötelező
      if (!v) return '';
      if (LINK_RE.test(v) || /[<>]/.test(v)) return 'Ide csak a település nevét (és ha szeretné, a címet) írja.';
      if (v.length < 2 || letters(v) < 2) return 'Kérjük, a település nevét adja meg.';
      return '';

    case 'uzenet':
      if (!v) return 'Kérjük, írja le röviden, miben segíthetünk.';
      if (v.length < LIMITS.uzenetMin || letters(v) < 5) return 'Kérjük, írjon egy kicsit bővebben a feladatról (legalább ' + LIMITS.uzenetMin + ' karakter).';
      if (v.length > LIMITS.uzenet) return 'Az üzenet legfeljebb ' + LIMITS.uzenet + ' karakter lehet.';
      return '';

    case 'adatkezeles':
      return checked ? '' : 'A küldéshez kérjük, jelölje be, hogy megismerte az Adatkezelési tájékoztatót.';

    default:
      return '';
  }
}
