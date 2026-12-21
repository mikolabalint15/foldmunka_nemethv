// Az űrlap közös mezőszabályainak tesztjei (böngésző + szerver ugyanezt használja):  npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fieldError, formatPhone, huNationalNumber, suggestEmail, LIMITS } from '../src/shared/validation.mjs';

const ok = (name, value, checked) => assert.equal(fieldError(name, value, checked), '', `${name}: „${value}” legyen érvényes`);
const bad = (name, value, part, checked) => {
  const msg = fieldError(name, value, checked);
  assert.ok(msg, `${name}: „${value}” legyen hibás`);
  if (part) assert.ok(msg.includes(part), `${name}: „${value}” üzenete tartalmazza: ${part} (kapott: ${msg})`);
};

test('név', () => {
  for (const v of ['Kovács Anna', 'Dr. Kiss-Nagy Éva', "O'Brien", 'Építő 2000 Kft.', 'Li', '  Szabó Béla  ']) ok('nev', v);
  bad('nev', '', 'adja meg a nevét');
  bad('nev', '   ', 'adja meg a nevét');
  bad('nev', 'A', 'legalább 2 betű');
  bad('nev', '12345', 'legalább 2 betű');
  bad('nev', '<b>Anna</b>', 'csak a nevét');
  bad('nev', 'anna@pelda.hu', 'csak a nevét');
  bad('nev', 'Nézd meg: https://pelda.hu', 'csak a nevét');
  bad('nev', 'a'.repeat(LIMITS.nev + 1), 'legfeljebb');
});

test('telefonszám: magyar számok', () => {
  for (const v of ['+36 30 123 4567', '06 30 123 4567', '06301234567', '+36-70/123-4567', '06 (20) 123 45 67', '0036 31 123 4567', '+36 1 234 5678', '06 87 123 456', '06 88/123-456']) ok('telefon', v);
  bad('telefon', '', 'adja meg a telefonszámát');
  bad('telefon', '+36 30 123 456', 'túl rövid'); // mobilnál 7 számjegy kell a körzet után
  bad('telefon', '06 30 123', 'túl rövid');
  bad('telefon', '06 87 123 45', 'túl rövid');
  bad('telefon', '+36 30 123 45678', 'túl hosszú');
  bad('telefon', '06 30 abc 4567', 'csak számjegy');
  bad('telefon', 'hívjon este', 'csak számjegy');
});

test('telefonszám: külföldi és előtag nélküli számok', () => {
  for (const v of ['+43 660 1234567', '+49 151 23456789', '30 123 4567', '87/123-456']) ok('telefon', v);
  bad('telefon', '12345', 'túl rövid');
  bad('telefon', '+1 ' + '2'.repeat(16), 'túl hosszú');
});

test('telefonszám egységes alakra hozása', () => {
  assert.equal(formatPhone('06301234567'), '+36 30 123 4567');
  assert.equal(formatPhone('06 (30) 123-4567'), '+36 30 123 4567');
  assert.equal(formatPhone('0036 70 1234567'), '+36 70 123 4567');
  assert.equal(formatPhone('+3612345678'), '+36 1 234 5678');
  assert.equal(formatPhone('06 87 123 456'), '+36 87 123 456');
  // Amit nem ismer fel biztosan, ahhoz nem nyúl (csak a szóközöket rendezi).
  assert.equal(formatPhone(' +43  660 1234567 '), '+43 660 1234567');
  assert.equal(formatPhone('30 123 4567'), '30 123 4567');
  assert.equal(formatPhone('06 30 12'), '06 30 12');
  assert.equal(huNationalNumber('+36 30 123 4567'), '301234567');
  assert.equal(huNationalNumber('+43 660 1234567'), null);
});

test('e-mail-cím', () => {
  for (const v of ['anna@example.hu', 'Kovacs.Anna+munka@Example.com', 'a_b-c@al.domain.co.uk', ' anna@example.hu ']) ok('email', v);
  bad('email', '', 'adja meg az e-mail-címét');
  bad('email', 'anna.example.hu', 'hiányzik a @');
  bad('email', 'anna @example.hu', 'szóköz');
  bad('email', 'anna@example', 'nem tűnik érvényes');
  bad('email', 'anna@@example.hu', 'nem tűnik érvényes');
  bad('email', 'anna..b@example.hu', 'nem tűnik érvényes');
  bad('email', 'anna@.example.hu', 'nem tűnik érvényes');
  bad('email', '@example.hu', 'nem tűnik érvényes');
  bad('email', `${'a'.repeat(LIMITS.email)}@example.hu`, 'nem tűnik érvényes');
});

test('e-mail-cím: elírásra javaslatot ad', () => {
  assert.equal(suggestEmail('anna@gmail.con'), 'anna@gmail.com');
  assert.equal(suggestEmail('Anna@GMIAL.com'), 'Anna@gmail.com');
  assert.equal(suggestEmail('viktor@freemial.hu'), 'viktor@freemail.hu');
  assert.equal(suggestEmail('anna@gmail.com'), '');
  assert.equal(suggestEmail('anna@constructor'), '');
  assert.equal(suggestEmail('nincs-kukac'), '');
});

test('helyszín (nem kötelező)', () => {
  for (const v of ['', '   ', 'Tapolca', 'Keszthely, Fő tér 1.', 'Ajka-Bódé']) ok('helyszin', v);
  bad('helyszin', '8', 'település nevét');
  bad('helyszin', 'www.pelda.hu', 'csak a település');
  bad('helyszin', '<i>Tapolca</i>', 'csak a település');
});

test('üzenet', () => {
  ok('uzenet', 'Árkot kellene ásni a kertben.');
  ok('uzenet', 'a'.repeat(LIMITS.uzenet));
  bad('uzenet', '', 'írja le röviden');
  bad('uzenet', 'Szia', 'bővebben');
  bad('uzenet', '1234567890 !!!', 'bővebben'); // betű nélkül nem leírás
  bad('uzenet', 'a'.repeat(LIMITS.uzenet + 1), 'legfeljebb');
});

test('adatkezelési nyilatkozat', () => {
  ok('adatkezeles', 'igen', true);
  bad('adatkezeles', 'igen', 'jelölje be', false);
});

test('ismeretlen mezőre nincs hiba', () => {
  ok('szolgaltatas', 'bármi');
});
