# Task-Detail: Erstellt-/Geändert-Datum anzeigen

| Feld | Wert |
|---|---|
| Status | done |
| Nächste Rolle | — (User: Deploy-Freigabe `appwrite-v27`) |
| Owner-Rolle | cicd-engineer |
| Datum | 2026-12-30 |

> Orchestrator-Log:
> - 2026-12-30 **Abkürzung:** Erste Umsetzung direkt ohne Pipeline (PR #166, `appwrite-v26` deployt), weil als Mini-Änderung eingeschätzt. Auf Wunsch des Users nachträglich durch alle Stufen geführt.
> - 2026-12-30 Requirements nachgezogen → Issue #167 mit AC1–AC7
> - 2026-12-30 Testdesign deckt 2 Defekte in v26 auf (D1, D2) → zurück an /developer
> - 2026-12-30 Fix + Tests grün, TC-M69 auf Dev bestanden → gate-go → /cicd-engineer (PR #168, `appwrite-v27`)

## 0. Product Manager

- **Wunsch (User, 2026-12-30):** In den Task-Details ist nicht sichtbar, wann ein Task erstellt und zuletzt geändert wurde. Gewünscht: Erstelldatum mit Uhrzeit, um das Alter eines Tasks zu sehen.
- Einordnung: TIER-2, klein, hoher Alltagsnutzen (Aufräumen alter Tasks). Kein Datenmodell-Aufwand.

## 1. Requirements

- **GitHub Issue:** [#167](https://github.com/SonGoku2078/SelfManaged/issues/167)
- **AC1** `Erstellt: TT.MM.JJJJ, HH:MM` (lokal) aus `createdAt`, unten im Detail-Panel.
- **AC2** Alter dahinter: `heute`, `gestern`, `vor N Tagen` (< 60), `vor N Monaten` (< 24), sonst `vor N Jahren`; nie „vor 1 Monaten/Jahren“.
- **AC3** `Geändert: …` aus `updatedAt`.
- **AC4** `Erledigt: …` aus `completedAt`, nur bei erledigten Tasks.
- **AC5** Fehlende/ungültige Werte → Angabe entfällt; ISO-Strings nach Server-Roundtrip werden gelesen.
- **AC6** Tooltip mit exaktem ISO-Zeitstempel.
- **AC7** Keine Schema-/Backend-Änderung.

## 2. Architektur

- **Daten:** `createdAt`, `updatedAt`, `completedAt` existieren in `Task` (`src/types.ts`), werden vom Store gesetzt (`addTask`, `updateTask`, `toggleComplete` u. a.), über Appwrite synchronisiert (`apps/functions/api/src/main.js`) und in `src/api/client.ts`/`cache.ts` zu `Date` revived. Nozbe-Import übernimmt das Original-Erstelldatum (`src/nozbe.ts`). → Nur Anzeige nötig.
- **Neues Modul `src/taskMeta.ts`** (rein, ohne React/DOM, testbar): `toValidDate`, `calendarDaysAgo`, `relativeAge`, `formatDateTime`.
- **UI:** `TaskDetailPanel.tsx` rendert ganz unten `.detail-meta` (Flex-Zeile, 12 px, `--text-secondary`, Trennlinie oben). Kein Einfluss auf Mobile (eigenes Detail-Sheet).
- **Trade-off:** Alter in **Kalendertagen** statt 24-h-Fenstern, damit „gestern“ dem Gefühl entspricht. Monate/Jahre **gerundet**, damit es keine Singular-Fehler gibt.

## 3. Implementierung

- v26 (PR #166): Meta-Zeile, Logik inline in `TaskDetailPanel.tsx`.
- v27 (Branch `fix/task-erstelldatum-pipeline`): Logik nach `src/taskMeta.ts` ausgelagert, Defekte D1/D2 behoben, Test `scripts/taskmeta.test.ts` in `npm test` und `scripts/run-tests.mjs` (TC-A14).

## 4. Testdesign

| TF | Prüft | AC | Test |
|---|---|---|---|
| TC-A14 | Format, Alter (heute/gestern/Tage/Monate/Jahre, Grenzen 59/60/365/730, kein „vor 1 …“ über 0–2000 Tage, Zukunft, Sommerzeit), ungültige Werte, ISO-Strings | AC1, AC2, AC5 | `scripts/taskmeta.test.ts` (auto) |
| TC-M69 | Meta-Zeile im Panel; Geändert springt beim Bearbeiten, Erstellt bleibt; Erledigt nur nach Abhaken; Tooltip ISO | AC1, AC3, AC4, AC6 | manuell, Dev |

## 5. Testausführung & Gate

**Gefundene Defekte (in v26 live):**

| # | Schwere | Defekt | Fix |
|---|---|---|---|
| D1 | Minor | 60 Tage zeigten „vor 1 Monaten“, 730 Tage „vor 1 Jahren“ (abgerundet) | `Math.round` statt `Math.floor` |
| D2 | Minor | „heute“/„gestern“ per 24-h-Fenster: gestern 23:00 erschien heute 08:00 als „heute“ | Kalendertage (`calendarDaysAgo`) |

**Läufe 2026-12-30:**
- `npm test` grün (alle Suites inkl. TC-A14, 18/18), `tsc -b` PASS, ESLint der neuen Dateien PASS.
- TC-M69 auf Dev (localhost:5173, dev.db) PASS: neuer Task → Erstellt/Geändert, kein Erledigt; Titel bearbeitet → Geändert aktualisiert, Erstellt bleibt; abgehakt → Erledigt erscheint.

**Gate: GO.**

## 6. CI/CD & Deployment

- v26: PR #166 → master (`8700dc2`), Tag `appwrite-v26`, deployt 2026-12-30.
- v27: PR #168 → master, Tag `appwrite-v27` (Freigabe durch User im Environment `appwrite-production`).
- Desktop-App: Thin Client, Neuladen genügt. Mobile/MCP: nicht betroffen.
