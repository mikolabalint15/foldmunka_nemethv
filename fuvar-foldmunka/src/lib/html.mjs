// Apró segédfüggvények a HTML-sablonokhoz (függőség nélkül).

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Szöveg biztonságos beillesztése HTML-be (tartalomba és attribútumba is). */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/**
 * Sablonfüggvény: a tömböket összefűzi, a false / null / undefined értékeket kihagyja.
 *   html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`
 * A behelyettesített értékeket NEM escape-eli – adatból jövő szövegnél használd az esc()-et.
 */
export function html(strings, ...values) {
  let out = '';
  strings.forEach((s, i) => {
    out += s;
    if (i < values.length) out += render(values[i]);
  });
  return out;
}
function render(v) {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  return String(v);
}

/** Dátum magyarul: '2027-01-15' → '2027. január 15.' */
const MONTHS = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
export function huDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '';
  return `${m[1]}. ${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}.`;
}

/** Felsorolás magyarul: ['a','b','c'] → 'a, b és c' */
export function huList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} és ${items[items.length - 1]}`;
}
