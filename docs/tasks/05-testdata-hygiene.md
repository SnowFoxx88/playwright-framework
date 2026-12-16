# 05 — Testdaten-Hygiene

## Probleme

- `tests/api/auth.api.spec.ts` registriert bei jedem Lauf einen neuen User; kein Cleanup → Daten wachsen unbegrenzt.
- `tests/ui/settings.spec.ts` überschreibt dauerhaft die Bio des Test-Accounts.
- `tests/ui/home.spec.ts` prüft `articleCards.first()` aus dem globalen Feed → verstößt gegen Regel 5, potenziell flaky.

## To do

- User-Cleanup: entweder (falls API es hergibt) löschen, oder Strategie festlegen (z. B. wenige feste Test-User / Cleanup in Setup / Akzeptanz dokumentieren).
- Settings-Bio: ursprüngliche Bio merken und im Cleanup wiederherstellen, oder Test auf eigenes Konto/Factory umstellen.
- `home.spec.ts`: Assertion auf Banner reduzieren oder eigenen Artikel via `buildArticle()` anlegen + `cleanup.track()` und gezielt prüfen.

## Akzeptanz

- Kein Test hinterlässt bei Erfolg oder Fehler dauerhaft Daten (außer bewusst dokumentierte Ausnahmen).
- Shared-State-Regel aus `AGENTS.md` wird eingehalten.
