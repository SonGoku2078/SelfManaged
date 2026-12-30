// #167: Erstellt-/Geändert-Angaben im Task-Detail (src/taskMeta.ts).
import { calendarDaysAgo, formatDateTime, relativeAge, toValidDate } from '../src/taskMeta';

let fails = 0;
const check = (name: string, cond: boolean, extra = '') => {
  if (cond) console.log(`✅ ${name}`);
  else { console.log(`❌ ${name} ${extra}`); fails++; }
};

// Fester "jetzt"-Zeitpunkt: 30.12.2026, 08:00 lokal.
const now = new Date(2026, 11, 30, 8, 0);
const daysBefore = (n: number, hour = 12) => new Date(2026, 11, 30 - n, hour, 0);
const age = (n: number, hour?: number) => relativeAge(daysBefore(n, hour), now);

// AC1/AC3: Datum + Uhrzeit
check('AC1 Format TT.MM.JJJJ, HH:MM', formatDateTime(new Date(2026, 11, 30, 9, 5)) === '30.12.2026, 09:05',
  formatDateTime(new Date(2026, 11, 30, 9, 5)));

// AC2: Alter in Kalendertagen
check('AC2 heute (früher am selben Tag)', relativeAge(new Date(2026, 11, 30, 0, 1), now) === 'heute');
check('AC2 gestern 23:00 → heute 08:00 = gestern (kein 24-h-Fenster)', age(1, 23) === 'gestern', age(1, 23));
check('AC2 gestern', age(1) === 'gestern');
check('AC2 vor 2 Tagen', age(2) === 'vor 2 Tagen');
check('AC2 vor 59 Tagen', age(59) === 'vor 59 Tagen');
check('AC2 60 Tage → vor 2 Monaten (nie "1 Monaten")', age(60) === 'vor 2 Monaten', age(60));
check('AC2 ein Jahr → vor 12 Monaten', age(365) === 'vor 12 Monaten', age(365));
check('AC2 730 Tage → vor 2 Jahren (nie "1 Jahren")', age(730) === 'vor 2 Jahren', age(730));
check('AC2 nie Singular-Fehler im Bereich 0..2000 Tage',
  Array.from({ length: 2000 }, (_, n) => age(n)).every((s) => !/^vor 1 /.test(s)));
check('AC2 Zukunft (Uhrzeit-Versatz) → heute', relativeAge(new Date(2026, 11, 31, 9), now) === 'heute');
check('AC2 über Monatsgrenze/Sommerzeit stabil', calendarDaysAgo(new Date(2026, 2, 28, 12), new Date(2026, 2, 30, 1)) === 2);

// AC5: fehlende/ungültige Werte, Strings nach Server-Roundtrip
check('AC5 null → keine Angabe', toValidDate(null) === null);
check('AC5 undefined → keine Angabe', toValidDate(undefined) === null);
check('AC5 Leerstring → keine Angabe', toValidDate('') === null);
check('AC5 Müll → keine Angabe (kein Invalid Date)', toValidDate('kein datum') === null);
check('AC5 ISO-String wird gelesen', toValidDate('2026-12-30T08:45:01.527+00:00')?.toISOString() === '2026-12-30T08:45:01.527Z');
const d = new Date(2026, 0, 1);
check('AC5 Date bleibt Date', toValidDate(d)?.getTime() === d.getTime());

if (fails) { console.log(`\n${fails} FEHLER`); process.exit(1); }
console.log('\n✅ PASS — Erstellt-/Geändert-Angaben korrekt.');
