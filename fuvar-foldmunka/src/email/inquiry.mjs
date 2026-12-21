// Az ajánlatkérő űrlap adatainak ellenőrzése és megtisztítása.
// Ugyanezt a modult használja a Cloudflare-függvény és a helyi fejlesztői szerver is.
import { services } from '../data/services.mjs';
import { fieldError, formatPhone, LIMITS } from '../shared/validation.mjs';

export const SERVICE_LABELS = {
  ...Object.fromEntries(services.map((s) => [s.id, s.name])),
  tobb: 'Több szolgáltatás együtt',
  egyeb: 'Egyéb',
};

// Vezérlőkarakterek ki; egysoros mezőben a sortörés is szóköz lesz (fejléc-befecskendezés ellen).
const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const multi = (v, max) =>
  String(v ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);

/**
 * @returns {{ ok: true, data: object } | { ok: false, errors: Record<string,string> }}
 */
export function parseInquiry(raw = {}) {
  const data = {
    nev: line(raw.nev, LIMITS.nev),
    telefon: line(raw.telefon, LIMITS.telefon),
    email: line(raw.email, LIMITS.email).toLowerCase(),
    szolgaltatas: line(raw.szolgaltatas, 20),
    helyszin: line(raw.helyszin, LIMITS.helyszin),
    uzenet: multi(raw.uzenet, LIMITS.uzenet),
  };
  const errors = {};

  // Ugyanazok a mezőszabályok, mint a böngészőben (src/shared/validation.mjs).
  for (const name of ['nev', 'telefon', 'email', 'helyszin', 'uzenet']) {
    const message = fieldError(name, data[name]);
    if (message) errors[name] = message;
  }
  if (data.szolgaltatas && !SERVICE_LABELS[data.szolgaltatas]) data.szolgaltatas = '';
  const consent = raw.adatkezeles;
  const consentError = fieldError('adatkezeles', '', consent === true || consent === 'igen' || consent === 'on' || consent === 'true');
  if (consentError) errors.adatkezeles = consentError;

  if (Object.keys(errors).length) return { ok: false, errors };
  data.szolgaltatasNev = data.szolgaltatas ? SERVICE_LABELS[data.szolgaltatas] : '';
  data.telefon = formatPhone(data.telefon); // a magyar számok egységes alakban: +36 30 123 4567
  data.telefonHref = (data.telefon.startsWith('+') ? '+' : '') + data.telefon.replace(/\D/g, '');
  return { ok: true, data };
}

/** Minta az e-mail-előnézethez és a tesztekhez. */
export const sampleInquiry = parseInquiry({
  nev: 'Kovács Anna',
  telefon: '+36 30 123 4567',
  email: 'kovacs.anna@example.com',
  szolgaltatas: 'foldmunka',
  helyszin: 'Keszthely',
  uzenet: 'Jó napot kívánok!\n\nA kertünkben kb. 15 méter hosszú árkot kellene kiásni vízvezetékhez, és a kitermelt földet elegyengetni. A kapu 2,2 méter széles.\n\nÁprilis első felében lenne rá szükség. Köszönöm!',
  adatkezeles: 'igen',
}).data;
