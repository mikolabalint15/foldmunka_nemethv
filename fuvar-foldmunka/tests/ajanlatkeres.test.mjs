// Az ajánlatkérő függvény tesztjei:  npm test
// A Resend felé menő hívásokat itt egy álszerver (mock) fogadja – valódi levél nem megy ki.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { onRequestPost, onRequest } from '../functions/api/ajanlatkeres.js';
import { parseInquiry } from '../src/email/inquiry.mjs';
import { site, mailFrom } from '../site.config.mjs';

const ORIGIN = 'https://pelda.hu';
const URL_ = `${ORIGIN}/api/ajanlatkeres`;
const valid = {
  nev: 'Kovács Anna',
  telefon: '+36 30 123 4567',
  email: 'Kovacs.Anna@Example.com',
  szolgaltatas: 'foldmunka',
  helyszin: 'Keszthely',
  uzenet: 'Árkot kellene ásni a kertben, kb. 15 méter.',
  adatkezeles: 'igen',
  website: '',
  t: 15000,
  id: 'a1b2c3d4-0000-4000-8000-123456789abc',
};

let calls;
let respond;
const realFetch = globalThis.fetch;
const realError = console.error;

beforeEach(() => {
  calls = [];
  respond = () => new Response(JSON.stringify({ id: 'mail_123' }), { status: 200, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (url, init) => {
    const call = { url: String(url), headers: init.headers, body: JSON.parse(init.body) };
    calls.push(call);
    return respond(call, calls.length);
  };
  console.error = () => {}; // a függvény hibanaplóját a tesztben nem írjuk ki
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

const jsonRequest = (body, headers = {}) => new Request(URL_, { method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN, ...headers }, body: JSON.stringify(body) });
const formRequest = (body) => new Request(URL_, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: ORIGIN }, body: new URLSearchParams(body).toString() });
async function run(request, env = { RESEND_API_KEY: 're_test_kulcs' }) {
  const pending = [];
  const res = await onRequestPost({ request, env, waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
  return res;
}

test('érvényes ajánlatkérés: két levél megy ki a Resenden át', async () => {
  const res = await run(jsonRequest(valid));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(calls.length, 2);

  const [owner, customer] = calls;
  for (const c of calls) {
    assert.equal(c.url, 'https://api.resend.com/emails');
    assert.equal(c.headers.authorization, 'Bearer re_test_kulcs');
    assert.equal(c.body.from, mailFrom);
    assert.ok(c.body.html.includes('<!doctype html>') && c.body.text.length > 50);
  }
  // 1) értesítés a vállalkozásnak – a válasz az érdeklődőnek megy
  assert.deepEqual(owner.body.to, [site.mail.ownerTo]);
  assert.equal(owner.body.reply_to, 'kovacs.anna@example.com');
  assert.equal(owner.body.subject, 'Új ajánlatkérés: Kovács Anna – Gépi földmunka, Keszthely');
  assert.equal(owner.headers['idempotency-key'], `${valid.id}-ertesites`);
  assert.ok(owner.body.html.includes('tel:+36301234567'));
  // 2) köszönő levél az érdeklődőnek – a válasz a vállalkozásnak megy
  assert.deepEqual(customer.body.to, ['kovacs.anna@example.com']);
  assert.equal(customer.body.reply_to, site.email);
  assert.equal(customer.body.subject, `Köszönjük megkeresését! – ${site.name}`);
  assert.equal(customer.headers['idempotency-key'], `${valid.id}-koszono`);
  // a levelek képei és betűi arról a címről töltődnek, ahonnan az űrlap érkezett
  assert.ok(customer.body.html.includes(`${ORIGIN}/assets/img/email-logo.png`));
});

test('a MAIL_TO és MAIL_FROM környezeti változó felülírja az alapértelmezést', async () => {
  await run(jsonRequest(valid), { RESEND_API_KEY: 're_x', MAIL_TO: 'masik@pelda.hu', MAIL_FROM: 'Teszt <teszt@pelda.hu>' });
  assert.deepEqual(calls[0].body.to, ['masik@pelda.hu']);
  assert.equal(calls[0].body.from, 'Teszt <teszt@pelda.hu>');
});

test('robotcsapda: kitöltött rejtett mező → siker látszik, levél nem megy', async () => {
  const res = await run(jsonRequest({ ...valid, website: 'http://spam.example' }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('időcsapda: 2 másodpercen belüli küldés → levél nem megy', async () => {
  const res = await run(jsonRequest({ ...valid, t: 300 }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('hiányos adatok → 422 és mezőnkénti hibaüzenet, levél nem megy', async () => {
  const res = await run(jsonRequest({ ...valid, nev: '', telefon: '12', email: 'nem-email', uzenet: '', adatkezeles: '' }));
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.equal(body.error, 'validation');
  assert.deepEqual(Object.keys(body.fields).sort(), ['adatkezeles', 'email', 'nev', 'telefon', 'uzenet']);
  assert.equal(calls.length, 0);
});

test('nincs API-kulcs → 503, nem próbál küldeni', async () => {
  const res = await run(jsonRequest(valid), {});
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'not_configured');
  assert.equal(calls.length, 0);
});

test('próbaüzem (EMAIL_DRY_RUN=1) → siker, de levél nem megy', async () => {
  const res = await run(jsonRequest(valid), { EMAIL_DRY_RUN: '1', RESEND_API_KEY: 're_x' });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('ha az értesítés nem megy ki → 502, és a köszönő levelet sem küldi el', async () => {
  respond = () => new Response(JSON.stringify({ name: 'validation_error', message: 'domain not verified' }), { status: 403 });
  const res = await run(jsonRequest(valid));
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'send_failed');
  assert.equal(calls.length, 1);
});

test('ha csak a köszönő levél nem megy ki → az ajánlatkérés attól még sikeres', async () => {
  respond = (_call, n) => (n === 1 ? new Response('{"id":"ok"}', { status: 200 }) : new Response('{"name":"rate_limit_exceeded"}', { status: 429 }));
  const res = await run(jsonRequest(valid));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 2);
});

test('más oldalról érkező kérés → 403', async () => {
  const res = await run(jsonRequest(valid, { origin: 'https://tamado.example' }));
  assert.equal(res.status, 403);
  assert.equal(calls.length, 0);
});

test('túl nagy kérés → 413', async () => {
  const res = await run(jsonRequest(valid, { 'content-length': '50000' }));
  assert.equal(res.status, 413);
  assert.equal(calls.length, 0);
});

test('hibás JSON → 400', async () => {
  const res = await run(new Request(URL_, { method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN }, body: '{nem json' }));
  assert.equal(res.status, 400);
});

test('JavaScript nélküli (hagyományos) űrlapküldés → átirányítás a köszönőoldalra', async () => {
  const { t, ...fields } = valid;
  const res = await run(formRequest(fields));
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), `${ORIGIN}/koszonjuk/`);
  assert.equal(calls.length, 2);
});

test('JavaScript nélküli küldés hibás adatokkal → átirányítás a hibaoldalra', async () => {
  const res = await run(formRequest({ nev: 'A', email: 'x' }));
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), `${ORIGIN}/uzenet-hiba/`);
  assert.equal(calls.length, 0);
});

test('GET kérés → 405', async () => {
  const res = onRequest();
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'POST');
});

test('a beküldött szöveg nem tud HTML-t vagy fejlécet becsempészni a levélbe', async () => {
  await run(jsonRequest({ ...valid, nev: 'Rossz Ember\r\nBcc: aldozat', uzenet: 'Szia <script>alert(1)</script> <img src=x onerror=alert(1)> & "idézet"' }));
  const owner = calls[0].body;
  assert.ok(!owner.html.includes('<script>alert'));
  assert.ok(!owner.html.includes('<img src=x'));
  assert.ok(owner.html.includes('&lt;script&gt;'));
  assert.ok(!/[\r\n]/.test(owner.subject), 'a tárgyban nem maradhat sortörés');
});

test('a név mezőbe írt HTML, webcím vagy e-mail-cím → 422', async () => {
  for (const nev of ['<script>alert(1)</script>', 'Olcsó hitel www.pelda.hu', 'valaki@pelda.hu']) {
    const res = await run(jsonRequest({ ...valid, nev }));
    assert.equal(res.status, 422, nev);
    assert.deepEqual(Object.keys((await res.json()).fields), ['nev']);
  }
  assert.equal(calls.length, 0);
});

test('parseInquiry: megtisztítja és egységesíti az adatokat', () => {
  const r = parseInquiry({ ...valid, nev: '  Kovács   Anna  ', telefon: '06 (30) 123-4567', szolgaltatas: 'nincs-ilyen', uzenet: 'Első sor\r\n\r\n\r\n\r\nMásodik sor' });
  assert.equal(r.ok, true);
  assert.equal(r.data.nev, 'Kovács Anna');
  assert.equal(r.data.email, 'kovacs.anna@example.com');
  assert.equal(r.data.telefon, '+36 30 123 4567');
  assert.equal(r.data.telefonHref, '+36301234567');
  assert.equal(r.data.szolgaltatas, '');
  assert.equal(r.data.uzenet, 'Első sor\n\nMásodik sor');
});

test('parseInquiry: a túl hosszú szöveget levágja', () => {
  const r = parseInquiry({ ...valid, uzenet: 'a'.repeat(5000), nev: 'b'.repeat(300) });
  assert.equal(r.data.uzenet.length, 2000);
  assert.equal(r.data.nev.length, 80);
});
