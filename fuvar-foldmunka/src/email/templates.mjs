// Az ajánlatkérő űrlap két e-mailje, a weboldal arculatában:
//   customerEmail – köszönő visszaigazolás az érdeklődőnek
//   ownerEmail    – értesítés a vállalkozásnak az új ajánlatkérésről
//
// Ugyanez a kód fut a Cloudflare-függvényben (éles küldés) és a buildben
// (az /email-elonezet/ oldal), így az előnézet pontosan azt mutatja, ami kimegy.
//
// E-mailben a régi levelezők miatt táblázatos szerkezet és beágyazott stílus kell;
// a webes betűtípust csak a korszerű levelezők töltik be, a többi Arialt mutat.
import { site } from '../../site.config.mjs';

const C = { ink: '#1b1d1f', graphite: '#2d3035', yellow: '#ffc20e', paper: '#f4f2ed', line: '#e4e1d9', muted: '#5b5f66', white: '#ffffff' };
const FONT_BODY = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FONT_HEAD = "'Big Shoulders','Arial Narrow','Helvetica Neue',Helvetica,Arial,sans-serif";

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

const telHref = `tel:${site.phone.href}`;

function shell({ baseUrl, title, preheader, body, footerNote }) {
  const home = `${baseUrl}/`;
  return `<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${esc(title)}</title>
<style>
@font-face{font-family:'Big Shoulders';src:url('${baseUrl}/assets/fonts/big-shoulders.woff2') format('woff2');font-weight:600 900;font-style:normal}
@font-face{font-family:'Inter';src:url('${baseUrl}/assets/fonts/inter.woff2') format('woff2');font-weight:400 700;font-style:normal}
:root{color-scheme:light only}
body{margin:0;padding:0;width:100%;background:${C.paper};-webkit-text-size-adjust:100%}
table{border-collapse:collapse}
img{border:0;outline:none;text-decoration:none}
a{color:${C.ink}}
@media (max-width:620px){
  .wrap{width:100%!important}
  .px{padding-left:22px!important;padding-right:22px!important}
  .h1{font-size:27px!important;line-height:31px!important}
  .btn-td{display:block!important;width:100%!important;padding:0 0 10px!important}
  .btn-a{display:block!important;text-align:center!important}
  .lbl{display:block!important;width:100%!important;padding:12px 0 2px!important;border:0!important}
  .val{display:block!important;width:100%!important;padding:0 0 12px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="background:${C.paper};">
<tr><td align="center" style="padding:28px 12px 36px;">
  <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${C.white};border-radius:2px;overflow:hidden;">
    <tr><td class="px" bgcolor="${C.ink}" style="background:${C.ink};padding:22px 40px;">
      <a href="${home}" style="text-decoration:none;color:${C.white};"><img src="${baseUrl}/assets/img/email-logo.png" width="224" height="52" alt="${esc(site.shortName)} – ${esc(site.tagline)}" style="display:block;width:224px;height:52px;font:800 20px/52px ${FONT_HEAD};color:${C.white};text-transform:uppercase;letter-spacing:1px;"></a>
    </td></tr>
    <tr><td height="10" bgcolor="${C.yellow}" style="height:10px;font-size:0;line-height:0;background:${C.yellow};background-image:repeating-linear-gradient(-45deg,${C.yellow} 0,${C.yellow} 14px,${C.ink} 14px,${C.ink} 28px);">&nbsp;</td></tr>
    ${body}
    <tr><td class="px" bgcolor="${C.paper}" style="background:${C.paper};padding:26px 40px 28px;border-top:1px solid ${C.line};font:400 13px/20px ${FONT_BODY};color:${C.muted};">
      <p style="margin:0 0 6px;font:800 17px/22px ${FONT_HEAD};letter-spacing:.6px;text-transform:uppercase;color:${C.ink};">${esc(site.name)}</p>
      <p style="margin:0 0 12px;">Gépi földmunka · Bontás · Fuvarozás · Daruzás és rakodás<br>${esc(site.city)} · <a href="${telHref}" style="color:${C.ink};text-decoration:none;font-weight:600;">${site.phone.display}</a> · <a href="${home}" style="color:${C.ink};font-weight:600;">${esc(site.domain)}</a></p>
      <p style="margin:0;font-size:12px;line-height:18px;">${footerNote}</p>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const eyebrow = (t) => `<p style="margin:0 0 10px;font:700 13px/18px ${FONT_HEAD};letter-spacing:1.6px;text-transform:uppercase;color:${C.muted};">${t}</p>`;
const h1 = (t) => `<h1 class="h1" style="margin:0 0 18px;font:800 32px/36px ${FONT_HEAD};letter-spacing:.3px;text-transform:uppercase;color:${C.ink};">${t}</h1>`;
const p = (t, extra = '') => `<p style="margin:0 0 16px;font:400 16px/26px ${FONT_BODY};color:${C.ink};${extra}">${t}</p>`;

function button(href, label, { primary = true } = {}) {
  const bg = primary ? C.yellow : C.white;
  const border = primary ? C.yellow : C.ink;
  return `<td class="btn-td" style="padding:0 10px 0 0;"><a class="btn-a" href="${href}" style="display:inline-block;background:${bg};border:2px solid ${border};border-radius:2px;padding:12px 20px;font:800 16px/20px ${FONT_HEAD};letter-spacing:.8px;text-transform:uppercase;color:${C.ink};text-decoration:none;white-space:nowrap;">${label}</a></td>`;
}
const buttons = (...cells) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 4px;"><tr>${cells.join('')}</tr></table>`;

function details(rows) {
  const tr = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) => `<tr>
        <td class="lbl" width="150" valign="top" style="width:150px;padding:11px 12px 11px 0;border-top:1px solid ${C.line};font:700 13px/20px ${FONT_HEAD};letter-spacing:1.2px;text-transform:uppercase;color:${C.muted};">${k}</td>
        <td class="val" valign="top" style="padding:11px 0;border-top:1px solid ${C.line};font:400 15px/23px ${FONT_BODY};color:${C.ink};">${v}</td>
      </tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-bottom:1px solid ${C.line};">${tr}</table>`;
}

const section = (inner, pad = '0 40px 28px') => `<tr><td class="px" style="padding:${pad};">${inner}</td></tr>`;

// ---------------------------------------------------------------------------
// 1) Köszönő levél az érdeklődőnek
// ---------------------------------------------------------------------------
export function customerEmail(d, { baseUrl }) {
  const subject = `Köszönjük megkeresését! – ${site.name}`;
  const steps = [
    ['Egyeztetés', 'Felvesszük Önnel a kapcsolatot, és megbeszéljük a helyszínt, a feladatot és az időpontot.'],
    ['Ajánlat', 'Az egyeztetés alapján árajánlatot adunk a munkára.'],
    ['Munkavégzés', 'A megbeszélt időpontban saját gépeinkkel elvégezzük a munkát.'],
  ];
  const stepRows = steps
    .map(
      ([t, txt], i) => `<tr>
        <td width="44" valign="top" style="width:44px;padding:0 0 14px;"><div style="width:30px;height:30px;border-radius:2px;background:${C.yellow};font:800 17px/30px ${FONT_HEAD};text-align:center;color:${C.ink};">${i + 1}</div></td>
        <td valign="top" style="padding:3px 0 14px;font:400 15px/23px ${FONT_BODY};color:${C.white};"><strong style="font:800 17px/22px ${FONT_HEAD};letter-spacing:.6px;text-transform:uppercase;color:${C.yellow};">${t}</strong><br><span style="color:#d9dbde;">${txt}</span></td>
      </tr>`,
    )
    .join('');

  const body = [
    section(`${eyebrow('Ajánlatkérés visszaigazolása')}${h1('Köszönjük megkeresését!')}${p(`Kedves ${esc(d.nev)}!`, 'font-weight:600;')}${p('Megkaptuk az ajánlatkérését. Hamarosan felvesszük Önnel a kapcsolatot a megadott elérhetőségek egyikén.')}`, '36px 40px 12px'),
    section(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.ink}" style="width:100%;background:${C.ink};border-radius:2px;"><tr><td style="padding:24px 24px 10px;">
        <p style="margin:0 0 16px;font:800 20px/24px ${FONT_HEAD};letter-spacing:.8px;text-transform:uppercase;color:${C.white};">Mi történik ezután?</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${stepRows}</table>
      </td></tr></table>`,
    ),
    section(
      `<p style="margin:0 0 6px;font:800 20px/24px ${FONT_HEAD};letter-spacing:.8px;text-transform:uppercase;color:${C.ink};">Az Ön által megadott adatok</p>
      ${details([
        ['Név', esc(d.nev)],
        ['Telefon', esc(d.telefon)],
        ['E-mail', esc(d.email)],
        ['Szolgáltatás', esc(d.szolgaltatasNev)],
        ['Helyszín', esc(d.helyszin)],
        ['Üzenet', nl2br(d.uzenet)],
      ])}`,
    ),
    section(`${p('Sürgős a munka, vagy pontosítana valamit? Hívjon minket bátran:')}${buttons(button(telHref, `Hívás: ${site.phone.display}`))}`, '0 40px 36px'),
  ].join('\n');

  const html = shell({
    baseUrl,
    title: subject,
    preheader: 'Megkaptuk az ajánlatkérését, hamarosan jelentkezünk.',
    body,
    footerNote: `Ezt az üzenetet azért kapta, mert a ${esc(site.domain)} weboldalon ajánlatot kért. Ha nem Ön küldte, kérjük, jelezze válaszlevélben. Az adatai kezeléséről az <a href="${baseUrl}/adatkezeles/" style="color:${C.muted};">Adatkezelési tájékoztató</a> ad felvilágosítást.`,
  });

  const text = [
    `Kedves ${d.nev}!`,
    '',
    'Köszönjük megkeresését! Megkaptuk az ajánlatkérését, és hamarosan felvesszük Önnel a kapcsolatot a megadott elérhetőségek egyikén.',
    '',
    'MI TÖRTÉNIK EZUTÁN?',
    ...steps.map(([t, txt], i) => `${i + 1}. ${t}: ${txt}`),
    '',
    'AZ ÖN ÁLTAL MEGADOTT ADATOK',
    `Név: ${d.nev}`,
    `Telefon: ${d.telefon}`,
    `E-mail: ${d.email}`,
    d.szolgaltatasNev ? `Szolgáltatás: ${d.szolgaltatasNev}` : null,
    d.helyszin ? `Helyszín: ${d.helyszin}` : null,
    'Üzenet:',
    d.uzenet,
    '',
    `Sürgős esetben hívjon: ${site.phone.display}`,
    '',
    '--',
    `${site.name} · ${site.city}`,
    `${baseUrl}/`,
    `Ezt az üzenetet azért kapta, mert a ${site.domain} weboldalon ajánlatot kért. Ha nem Ön küldte, kérjük, jelezze válaszlevélben. Adatkezelési tájékoztató: ${baseUrl}/adatkezeles/`,
  ]
    .filter((l) => l !== null)
    .join('\n');

  return { subject, html, text };
}

// ---------------------------------------------------------------------------
// 2) Értesítés a vállalkozásnak
// ---------------------------------------------------------------------------
export function ownerEmail(d, { baseUrl, receivedAt = new Date() }) {
  const when = new Intl.DateTimeFormat('hu-HU', { timeZone: 'Europe/Budapest', dateStyle: 'long', timeStyle: 'short' }).format(receivedAt);
  const what = [d.szolgaltatasNev, d.helyszin].filter(Boolean).join(', ');
  const subject = `Új ajánlatkérés: ${d.nev}${what ? ` – ${what}` : ''}`;
  const replySubject = encodeURIComponent(`Ajánlatkérése – ${site.name}`);
  const mailHref = `mailto:${encodeURIComponent(d.email).replace(/%40/g, '@')}?subject=${replySubject}`;
  const callHref = `tel:${d.telefonHref}`;

  const body = [
    section(
      `${eyebrow('Új ajánlatkérés a weboldalról')}${h1(`${esc(d.nev)} ajánlatot kér`)}
      <p style="margin:0 0 20px;font:400 15px/23px ${FONT_BODY};color:${C.muted};">${what ? `<strong style="color:${C.ink};">${esc(what)}</strong> · ` : ''}Beérkezett: ${esc(when)}</p>
      ${buttons(button(callHref, `Visszahívás: ${esc(d.telefon)}`), button(mailHref, 'Válasz e-mailben', { primary: false }))}`,
      '36px 40px 26px',
    ),
    section(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;"><tr>
        <td width="5" bgcolor="${C.yellow}" style="width:5px;background:${C.yellow};font-size:0;line-height:0;">&nbsp;</td>
        <td bgcolor="${C.paper}" style="background:${C.paper};padding:18px 20px;">
          <p style="margin:0 0 8px;font:700 13px/18px ${FONT_HEAD};letter-spacing:1.4px;text-transform:uppercase;color:${C.muted};">Az üzenet</p>
          <p style="margin:0;font:400 16px/26px ${FONT_BODY};color:${C.ink};">${nl2br(d.uzenet)}</p>
        </td>
      </tr></table>`,
    ),
    section(
      details([
        ['Név', esc(d.nev)],
        ['Telefon', `<a href="${callHref}" style="color:${C.ink};font-weight:600;">${esc(d.telefon)}</a>`],
        ['E-mail', `<a href="${mailHref}" style="color:${C.ink};font-weight:600;">${esc(d.email)}</a>`],
        ['Szolgáltatás', esc(d.szolgaltatasNev)],
        ['Helyszín', esc(d.helyszin)],
      ]),
      '0 40px 34px',
    ),
  ].join('\n');

  const html = shell({
    baseUrl,
    title: subject,
    preheader: `${d.nev}: ${d.uzenet.replace(/\s+/g, ' ').slice(0, 110)}`,
    body,
    footerNote: 'Erre a levélre válaszolva közvetlenül az érdeklődőnek ír. Az érdeklődő automatikus visszaigazolást kapott arról, hogy az üzenete megérkezett.',
  });

  const text = [
    `ÚJ AJÁNLATKÉRÉS A WEBOLDALRÓL`,
    `Beérkezett: ${when}`,
    '',
    `Név: ${d.nev}`,
    `Telefon: ${d.telefon}`,
    `E-mail: ${d.email}`,
    d.szolgaltatasNev ? `Szolgáltatás: ${d.szolgaltatasNev}` : null,
    d.helyszin ? `Helyszín: ${d.helyszin}` : null,
    '',
    'Üzenet:',
    d.uzenet,
    '',
    '--',
    'Erre a levélre válaszolva közvetlenül az érdeklődőnek ír. Az érdeklődő automatikus visszaigazolást kapott.',
  ]
    .filter((l) => l !== null)
    .join('\n');

  return { subject, html, text };
}
