// #167: Erstellt-/Geändert-/Erledigt-Angaben im Task-Detail.
// Reine Funktionen, damit sie ohne DOM testbar sind (scripts/taskmeta.test.ts).

/** Date | ISO-String | leer → Date oder null (ungültig/leer). Nach einem
 *  Server-Roundtrip kommen Zeitstempel als String an. */
export function toValidDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Kalendertage zwischen d und now (lokale Zeit, nicht 24-h-Fenster):
 *  gestern 23:00 → heute 08:00 ergibt 1. */
export function calendarDaysAgo(d: Date, now: Date = new Date()): number {
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((b.getTime() - a.getTime()) / 864e5);
}

/** "heute" / "gestern" / "vor N Tagen" (< 60) / "vor N Monaten" (< 24) / "vor N Jahren". */
export function relativeAge(d: Date, now: Date = new Date()): string {
  const days = calendarDaysAgo(d, now);
  if (days < 1) return 'heute'; // auch bei Uhrzeit-Versatz in die Zukunft
  if (days === 1) return 'gestern';
  if (days < 60) return `vor ${days} Tagen`;
  // Gerundet statt abgerundet: ab 60 Tagen also mindestens "2 Monate".
  const months = Math.round(days / 30.44);
  if (months < 24) return `vor ${months} Monaten`;
  return `vor ${Math.round(days / 365.25)} Jahren`;
}

/** "30.12.2026, 09:45" (lokale Zeit). */
export function formatDateTime(d: Date): string {
  return d.toLocaleString('de-CH', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
