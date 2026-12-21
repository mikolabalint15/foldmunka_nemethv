// Cloudflare Pages Function: az ajánlatkérő űrlap fogadása és a két e-mail elküldése a Resenddel.
//
//   POST /api/ajanlatkeres
//     → értesítés a vállalkozásnak (válaszcím: az érdeklődő)
//     → köszönő visszaigazolás az érdeklődőnek
//
// Környezeti változók (Cloudflare → Workers & Pages → a projekt → Settings → Variables and Secrets):
//   RESEND_API_KEY   (titkos, kötelező)  a Resend API-kulcsa
//   MAIL_TO          (nem kötelező)      az értesítés címzettje; alapértelmezés: site.mail.ownerTo
//   MAIL_FROM        (nem kötelező)      feladó; alapértelmezés: „Név <info@domain>” a site.config.mjs-ből
//   EMAIL_DRY_RUN=1  (nem kötelező)      próbaüzem: nem küld levelet, csak sikert jelez
import { site, mailFrom } from '../../site.config.mjs';
import { parseInquiry } from '../../src/email/inquiry.mjs';
import { customerEmail, ownerEmail } from '../../src/email/templates.mjs';

const RESEND_URL = 'https://api.resend.com/emails';
const MAX_BODY = 20000; // bájt – ennél nagyobb kérést nem fogadunk
const MIN_FILL_MS = 2000; // ennél gyorsabban ember nem tölti ki az űrlapot

const baseHeaders = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...baseHeaders, 'content-type': 'application/json; charset=utf-8', ...extra } });
const redirect = (url) => new Response(null, { status: 303, headers: { ...baseHeaders, location: url } });

async function readBody(request) {
  const type = (request.headers.get('content-type') || '').toLowerCase();
  if (type.includes('application/json')) return { fields: await request.json(), isJson: true };
  if (type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data')) {
    const fd = await request.formData();
    const fields = {};
    for (const [k, v] of fd.entries()) if (typeof v === 'string') fields[k] = v;
    return { fields, isJson: false };
  }
  return { fields: null, isJson: true };
}

async function send(env, mail, idempotencyKey) {
  const headers = { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' };
  if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
  const res = await fetch(RESEND_URL, { method: 'POST', headers, body: JSON.stringify(mail) });
  if (!res.ok) {
    let detail = '';
    try {
      const j = await res.json();
      detail = j.name || j.message || '';
    } catch {
      /* nem JSON válasz */
    }
    const err = new Error(`Resend ${res.status}${detail ? `: ${detail}` : ''}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function onRequestPost({ request, env = {}, waitUntil }) {
  const url = new URL(request.url);

  // Csak a saját oldalunkról érkező kérést fogadjuk.
  const origin = request.headers.get('origin');
  if (origin) {
    let host = '';
    try {
      host = new URL(origin).host;
    } catch {
      /* hibás Origin fejléc */
    }
    if (host !== url.host) return json({ ok: false, error: 'forbidden' }, 403);
  }
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return json({ ok: false, error: 'too_large' }, 413);

  let parsed;
  try {
    parsed = await readBody(request);
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const { fields, isJson } = parsed;
  if (!fields || typeof fields !== 'object') return json({ ok: false, error: 'bad_request' }, 400);

  // JavaScript nélküli böngészőből hagyományos űrlapküldés érkezik: ott oldalra irányítunk.
  const done = () => (isJson ? json({ ok: true }) : redirect(`${url.origin}/koszonjuk/`));
  const fail = (body, status) => (isJson ? json(body, status) : redirect(`${url.origin}/uzenet-hiba/`));

  // Robotszűrés: a rejtett mezőt ember nem tölti ki, és 2 másodpercnél gyorsabban sem küld.
  // Ilyenkor sikert jelzünk, de levelet nem küldünk.
  if (String(fields.website || '').trim() !== '') return done();
  const elapsed = Number(fields.t);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS) return done();

  const result = parseInquiry(fields);
  if (!result.ok) return fail({ ok: false, error: 'validation', fields: result.errors }, 422);
  const d = result.data;

  if (env.EMAIL_DRY_RUN === '1') return done();
  if (!env.RESEND_API_KEY) {
    console.error('Ajánlatkérés: hiányzik a RESEND_API_KEY környezeti változó.');
    return fail({ ok: false, error: 'not_configured' }, 503);
  }

  const from = env.MAIL_FROM || mailFrom;
  const ownerTo = env.MAIL_TO || site.mail.ownerTo;
  const ctx = { baseUrl: url.origin, receivedAt: new Date() };
  const id = /^[A-Za-z0-9-]{8,64}$/.test(String(fields.id || '')) ? String(fields.id) : '';

  // 1) Értesítés a vállalkozásnak – ha ez nem megy ki, a látogató hibát lát, és telefonálhat.
  const owner = ownerEmail(d, ctx);
  try {
    await send(env, { from, to: [ownerTo], reply_to: d.email, subject: owner.subject, html: owner.html, text: owner.text, tags: [{ name: 'tipus', value: 'ajanlatkeres-ertesites' }] }, id && `${id}-ertesites`);
  } catch (err) {
    console.error(`Ajánlatkérés: az értesítés küldése nem sikerült (${err.message}).`);
    return fail({ ok: false, error: 'send_failed' }, 502);
  }

  // 2) Köszönő levél az érdeklődőnek – ha nem megy ki, az ajánlatkérés attól még megérkezett.
  const customer = customerEmail(d, ctx);
  const thanks = send(env, { from, to: [d.email], reply_to: site.email, subject: customer.subject, html: customer.html, text: customer.text, tags: [{ name: 'tipus', value: 'ajanlatkeres-koszono' }] }, id && `${id}-koszono`).catch((err) => {
    console.error(`Ajánlatkérés: a köszönő levél küldése nem sikerült (${err.message}).`);
  });
  if (typeof waitUntil === 'function') waitUntil(thanks);
  else await thanks;

  return done();
}

// Minden más kérésmód (GET stb.)
export function onRequest() {
  return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' });
}
